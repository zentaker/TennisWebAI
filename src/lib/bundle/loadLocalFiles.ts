import { BundleLoadError } from './errors';
import type { AnalysisBundleManifestV1, LoadedBundle, RalliesV1, SessionV1 } from './types';
import { validateChecksums } from './validateChecksums';
import { validateConsistency } from './validateConsistency';
import { validateFingerprint } from './validateFingerprint';
import { validateSchemas } from './validateSchemas';

const decoder = new TextDecoder();

export async function loadBundleFiles(
	input: File[],
	provenance: LoadedBundle['provenance']
): Promise<LoadedBundle> {
	const files = new Map<string, Uint8Array>();
	for (const file of input)
		files.set(
			(file.webkitRelativePath || file.name).split('/').pop() || file.name,
			new Uint8Array(await file.arrayBuffer())
		);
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
	return {
		manifest,
		session,
		rallies,
		files,
		provenance,
		validation: { valid: true, state: 'VALID', issues: [] }
	};
}
