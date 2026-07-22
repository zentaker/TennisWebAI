import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadBundleFiles } from './loadLocalFiles';
import { parseJsonl } from './parseJsonl';
import { validators } from './schemaRegistry';
import { validateSingleRally } from './validateSingleRally';
import type { FixtureSource, LoadedBundle } from './types';
const root = resolve('static/fixtures/stage1b-real-single-rally');
async function source() {
	return JSON.parse(await readFile(resolve(root, 'FIXTURE_SOURCE.json'), 'utf8')) as FixtureSource;
}
async function fixtureFiles() {
	const provenance = await source();
	const names = [
		'manifest.json',
		'FIXTURE_SOURCE.json',
		...provenance.bundle_files.filter((name) => name !== 'manifest.json'),
		...provenance.evidence_files
	];
	return Promise.all(
		names.map(async (name) => new File([await readFile(resolve(root, name))], name))
	);
}
async function bundle() {
	return loadBundleFiles(await fixtureFiles(), 'included-fixture');
}
function analysis(value: LoadedBundle) {
	if (!value.analysis) throw new Error('analysis missing');
	return value.analysis;
}
describe('approved real Single Rally bundle', () => {
	it('pins approved Core source and fingerprint', async () => {
		const value = await source();
		expect(value.source_tag).toBe('tennisai-stage1b-real-single-rally-v1.0.0');
		expect(value.source_commit).toBe('ad06b3bc77734c234012fd4990f17383ef0fc029');
		expect(value.bundle_fingerprint).toBe(
			'1c0bd683ea349b682be852d02fe7917bea181d8daad42aa97737578d8ceb8009'
		);
	});
	it('loads seven bundle files and parses detailed records', async () => {
		const value = await bundle(),
			data = analysis(value);
		expect((await source()).bundle_files).toHaveLength(7);
		expect(data.rally.rally_id).toBe('rally_001');
		expect(data.ballTrack).toHaveLength(527);
		expect(data.events).toHaveLength(10);
		expect(data.events.filter((e) => e.event_type === 'contact')).toHaveLength(4);
		expect(data.events.filter((e) => e.event_type === 'bounce')).toHaveLength(5);
		expect(data.events.filter((e) => e.event_type === 'serve')).toHaveLength(1);
	});
	it('preserves approved partial state and real counts', async () => {
		const value = await bundle(),
			data = analysis(value);
		expect(value.session.status).toBe('partial');
		expect(data.rally.status).toBe('partial');
		expect(value.session.surface).toBe('unknown');
		expect(data.courtMap.calibration_status).toBe('approved');
		expect(value.manifest.source_video.storage).toBe('external');
		expect(data.ballTrack.filter((p) => p.visible)).toHaveLength(383);
		expect(data.ballTrack.filter((p) => p.source === 'interpolated')).toHaveLength(19);
		expect(data.ballTrack.filter((p) => !p.visible && p.source !== 'interpolated')).toHaveLength(
			125
		);
		expect(value.evidence?.alignmentReport?.event_track_summary).toMatchObject({
			detected_exact: 8,
			interpolated_exact: 2,
			missing_exact: 0
		});
	});
	it('rejects malformed and schema-invalid JSONL', () => {
		expect(parseJsonl(new TextEncoder().encode('{bad}\n'), validators.event).issues[0].code).toBe(
			'INVALID_JSONL'
		);
		expect(parseJsonl(new TextEncoder().encode('{}\n'), validators.event).issues[0].code).toBe(
			'INVALID_JSONL_RECORD'
		);
	});
	it.each(['count', 'rally-id', 'bounds'])('rejects inconsistent %s', async (kind) => {
		const value = await bundle(),
			data = structuredClone(analysis(value));
		if (kind === 'count') data.rally.event_count = 9;
		if (kind === 'rally-id') data.events[0].rally_id = 'other';
		if (kind === 'bounds') {
			data.ballTrack[100].visible = true;
			data.ballTrack[100].pixel_x = 9999;
			data.ballTrack[100].pixel_y = 1;
		}
		expect(
			validateSingleRally(
				value.manifest,
				value.session,
				[data.rally],
				data.events,
				data.ballTrack,
				data.courtMap,
				data.metrics
			).length
		).toBeGreaterThan(0);
	});
	it('contains no personal paths or synthetic marks', async () => {
		const names = await readdir(root);
		const texts = await Promise.all(
			names
				.filter((name) => !name.endsWith('.svg'))
				.map((name) => readFile(resolve(root, name), 'utf8'))
		);
		expect(texts.join('\n')).not.toContain('/Users/');
		const value = await bundle();
		expect(value.analysis?.courtMap.calibration_status).not.toBe('synthetic');
		expect(value.manifest.limitations).not.toContain('synthetic');
	});
});
