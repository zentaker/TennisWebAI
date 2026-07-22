import { BundleLoadError } from './errors';
import type {
	AnalysisBundleManifestV1,
	BallTrackPointV1,
	CourtMapV1,
	EventV1,
	LoadedBundle,
	MetricsV1,
	RalliesV1,
	SessionV1,
	SingleRallyEvidence
} from './types';
import { validateChecksums } from './validateChecksums';
import { validateConsistency } from './validateConsistency';
import { validateFingerprint } from './validateFingerprint';
import { validateSchemas } from './validateSchemas';
import { parseJsonl } from './parseJsonl';
import { validators } from './schemaRegistry';
import { validateSingleRally } from './validateSingleRally';

const decoder = new TextDecoder();

export function normalizeBundlePath(file: File): string {
	const relativePath = file.webkitRelativePath;
	if (!relativePath) return validatePath(file.name);
	const normalized = relativePath.replaceAll('\\', '/');
	if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized)) return unsafe(relativePath);
	const segments = normalized.split('/');
	if (segments.length < 2) return validatePath(normalized);
	if (segments.some((segment) => !segment || segment === '.' || segment === '..'))
		return unsafe(relativePath);
	return validatePath(segments.slice(1).join('/'));
}

function validatePath(path: string): string {
	const normalized = path.replaceAll('\\', '/');
	if (
		!normalized ||
		normalized.startsWith('/') ||
		/^[A-Za-z]:/.test(normalized) ||
		normalized.split('/').some((segment) => !segment || segment === '.' || segment === '..')
	)
		return unsafe(path);
	return normalized;
}

function unsafe(path: string): never {
	throw new BundleLoadError('UNSAFE_FILE_PATH', [
		{ code: 'UNSAFE_FILE_PATH', file: path, message: `Unsafe bundle file path: ${path}` }
	]);
}

export async function loadBundleFiles(
	input: File[],
	provenance: LoadedBundle['provenance']
): Promise<LoadedBundle> {
	const files = new Map<string, Uint8Array>();
	for (const file of input) {
		const path = normalizeBundlePath(file);
		if (files.has(path))
			throw new BundleLoadError('DUPLICATE_FILE_PATH', [
				{ code: 'DUPLICATE_FILE_PATH', file: path, message: `Duplicate bundle file path: ${path}` }
			]);
		files.set(path, new Uint8Array(await file.arrayBuffer()));
	}
	for (const required of ['manifest.json', 'session.json', 'rallies.json']) {
		if (!files.has(required))
			throw new BundleLoadError('MISSING_FILE', [
				{ code: 'MISSING_FILE', file: required, message: `Required file missing: ${required}` }
			]);
	}
	let values: Record<'manifest' | 'session' | 'rallies', unknown>;
	try {
		values = {
			manifest: JSON.parse(decoder.decode(files.get('manifest.json'))),
			session: JSON.parse(decoder.decode(files.get('session.json'))),
			rallies: JSON.parse(decoder.decode(files.get('rallies.json')))
		};
	} catch {
		throw new BundleLoadError('INVALID_SCHEMA', [
			{ code: 'INVALID_JSON', message: 'Bundle contains invalid JSON' }
		]);
	}
	const schemaIssues = validateSchemas(values);
	if (schemaIssues.length) throw new BundleLoadError('INVALID_SCHEMA', schemaIssues);
	const manifest = values.manifest as AnalysisBundleManifestV1;
	const session = values.session as SessionV1;
	const rallies = values.rallies as RalliesV1;
	const checksumIssues = await validateChecksums(manifest, files);
	if (checksumIssues.length) {
		const state = checksumIssues.some((issue) => issue.code === 'MISSING_FILE')
			? 'MISSING_FILE'
			: 'INVALID_CHECKSUM';
		throw new BundleLoadError(state, checksumIssues);
	}
	if (!(await validateFingerprint(manifest)))
		throw new BundleLoadError('INVALID_FINGERPRINT', [
			{ code: 'FINGERPRINT_PORT_MISMATCH', message: 'Bundle fingerprint is invalid' }
		]);
	const consistencyIssues = validateConsistency(manifest, session, rallies);
	if (consistencyIssues.length) throw new BundleLoadError('INCONSISTENT_BUNDLE', consistencyIssues);
	let analysis: LoadedBundle['analysis'];
	let evidence: SingleRallyEvidence | undefined;
	if (files.has('events.jsonl') || files.has('ball_track.jsonl')) {
		const required = ['events.jsonl', 'ball_track.jsonl', 'court_map.json', 'metrics.json'];
		for (const path of required)
			if (!files.has(path))
				throw new BundleLoadError('MISSING_FILE', [
					{
						code: 'MISSING_FILE',
						file: path,
						message: `Required Single Rally file missing: ${path}`
					}
				]);
		// Manifest collection versions map explicitly to their record schemas.
		if (
			manifest.files.events?.schema_version !== 'events.v1' ||
			manifest.files.ball_track?.schema_version !== 'ball_track.v1'
		)
			throw new BundleLoadError('INVALID_SCHEMA', [
				{ code: 'UNSUPPORTED_RECORD_SCHEMA', message: 'Unsupported JSONL collection schema' }
			]);
		const parsedEvents = parseJsonl<EventV1>(
			files.get('events.jsonl')!,
			validators.event,
			manifest.files.events.allow_empty_jsonl
		);
		const parsedTrack = parseJsonl<BallTrackPointV1>(
			files.get('ball_track.jsonl')!,
			validators.ballTrackPoint,
			manifest.files.ball_track.allow_empty_jsonl
		);
		const detailIssues = [...parsedEvents.issues, ...parsedTrack.issues];
		const rallyIssues = rallies.rallies.flatMap((record, index) =>
			validators.rallyRecord(record)
				? []
				: [
						{
							code: 'INVALID_JSONL_RECORD',
							file: 'rallies.json',
							path: `/rallies/${index}`,
							message: 'Invalid rally_record.v1'
						}
					]
		);
		let courtMap: unknown, metricsValue: unknown;
		try {
			courtMap = JSON.parse(decoder.decode(files.get('court_map.json')));
			metricsValue = JSON.parse(decoder.decode(files.get('metrics.json')));
		} catch {
			detailIssues.push({ code: 'INVALID_JSON', message: 'Invalid Single Rally JSON' });
		}
		if (!validators.courtMap(courtMap))
			detailIssues.push({
				code: 'INVALID_SCHEMA',
				file: 'court_map.json',
				message: 'Invalid court_map.v1'
			});
		if (!validators.metrics(metricsValue))
			detailIssues.push({
				code: 'INVALID_SCHEMA',
				file: 'metrics.json',
				message: 'Invalid metrics.v1'
			});
		detailIssues.push(...rallyIssues);
		if (detailIssues.length) throw new BundleLoadError('INVALID_SCHEMA', detailIssues);
		const court = courtMap as CourtMapV1,
			metrics = metricsValue as MetricsV1;
		const singleIssues = validateSingleRally(
			manifest,
			session,
			rallies.rallies,
			parsedEvents.records,
			parsedTrack.records,
			court,
			metrics
		);
		if (singleIssues.length) throw new BundleLoadError('INCONSISTENT_BUNDLE', singleIssues);
		analysis = {
			rally: rallies.rallies[0],
			events: parsedEvents.records,
			ballTrack: parsedTrack.records,
			courtMap: court,
			metrics
		};
		const report = (name: string): unknown | undefined => {
			const bytes = files.get(name);
			if (!bytes) return undefined;
			try {
				return JSON.parse(decoder.decode(bytes));
			} catch {
				return undefined;
			}
		};
		const evidenceNames = [
			'REFERENCE_SOURCE.json',
			'alignment-report.json',
			'event-track-alignment.json'
		];
		const missing = evidenceNames.filter((name) => !files.has(name));
		evidence = {
			fixtureSource: report('FIXTURE_SOURCE.json') as SingleRallyEvidence['fixtureSource'],
			referenceSource: report('REFERENCE_SOURCE.json') as SingleRallyEvidence['referenceSource'],
			alignmentReport: report('alignment-report.json') as SingleRallyEvidence['alignmentReport'],
			eventTrackAlignment: report(
				'event-track-alignment.json'
			) as SingleRallyEvidence['eventTrackAlignment'],
			reports: {},
			missing
		};
	}
	return {
		manifest,
		session,
		rallies,
		files,
		provenance,
		validation: { valid: true, state: 'VALID', issues: [] },
		analysis,
		evidence
	};
}
