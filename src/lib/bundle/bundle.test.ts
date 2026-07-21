import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AnalysisBundleManifestV1, RalliesV1, SessionV1 } from './types';
import { loadBundleFiles } from './loadLocalFiles';
import { calculateBundleFingerprint, validateFingerprint } from './validateFingerprint';
import { validateConsistency } from './validateConsistency';
import { validateSchemas } from './validateSchemas';
import { getOverlayCapabilities } from '$lib/visualization/overlayCapabilities';

const fixture = resolve('static/fixtures/stage0b-analysis-bundle');
async function values() {
	const [manifestText, sessionText, ralliesText] = await Promise.all(
		['manifest.json', 'session.json', 'rallies.json'].map((name) =>
			readFile(resolve(fixture, name), 'utf8')
		)
	);
	return {
		manifest: JSON.parse(manifestText) as AnalysisBundleManifestV1,
		session: JSON.parse(sessionText) as SessionV1,
		rallies: JSON.parse(ralliesText) as RalliesV1
	};
}
async function files() {
	return Promise.all(
		['manifest.json', 'session.json', 'rallies.json'].map(
			async (name) => new File([await readFile(resolve(fixture, name))], name)
		)
	);
}

describe('frozen Stage 0B bundle', () => {
	it('validates schemas and frozen fingerprint', async () => {
		const bundle = await values();
		expect(validateSchemas(bundle)).toEqual([]);
		expect(await calculateBundleFingerprint(bundle.manifest)).toBe(
			'b6241f26680c13774f13cc832f9ae3226f6fe9c187c6d02ba3f166c406be34bf'
		);
		expect(await validateFingerprint(bundle.manifest)).toBe(true);
	});
	it('loads local files with checksums and consistency', async () => {
		const bundle = await loadBundleFiles(await files(), 'local-directory');
		expect(bundle.validation.valid).toBe(true);
		expect(bundle.provenance).toBe('local-directory');
	});
	it('preserves honest empty analysis state', async () => {
		const bundle = await values();
		expect(bundle.manifest.status).toBe('complete');
		expect(bundle.session.status).toBe('not_analyzed');
		expect(bundle.rallies.status).toBe('not_analyzed');
		expect(bundle.rallies.rallies).toHaveLength(0);
		expect(bundle.manifest.source_video.storage).toBe('external');
	});
	it('disables every unavailable overlay', async () => {
		expect(getOverlayCapabilities((await values()).manifest)).toHaveLength(8);
		expect(getOverlayCapabilities((await values()).manifest).every((item) => !item.enabled)).toBe(
			true
		);
	});
	it.each([
		[
			'session id',
			(_m: AnalysisBundleManifestV1, s: SessionV1) => {
				s.session_id = 'other';
			},
			'SESSION_ID_MISMATCH'
		],
		[
			'profile',
			(_m: AnalysisBundleManifestV1, s: SessionV1) => {
				s.processing_profile = 'STANDARD';
			},
			'PROFILE_MISMATCH'
		],
		[
			'surface',
			(_m: AnalysisBundleManifestV1, s: SessionV1) => {
				s.surface = 'clay';
			},
			'SURFACE_MISMATCH'
		],
		[
			'source name',
			(_m: AnalysisBundleManifestV1, s: SessionV1) => {
				s.source_video.display_name = 'other.mp4';
			},
			'SOURCE_NAME_MISMATCH'
		],
		[
			'source sha',
			(_m: AnalysisBundleManifestV1, s: SessionV1) => {
				s.source_video.sha256 = '0'.repeat(64);
			},
			'SOURCE_SHA_MISMATCH'
		],
		[
			'rallies id',
			(m: AnalysisBundleManifestV1, s: SessionV1, r: RalliesV1) => {
				r.session_id = 'other';
			},
			'RALLIES_SESSION_ID_MISMATCH'
		]
	])('detects inconsistent %s', async (_name, mutate, code) => {
		const { manifest, session, rallies } = await values();
		mutate(manifest, session, rallies);
		expect(validateConsistency(manifest, session, rallies).map((i) => i.code)).toContain(code);
	});
	it('rejects missing required file', async () => {
		await expect(
			loadBundleFiles(
				(await files()).filter((f) => f.name !== 'rallies.json'),
				'drag-and-drop'
			)
		).rejects.toMatchObject({ state: 'MISSING_FILE' });
	});
	it('rejects altered checksum', async () => {
		const changed = await files();
		const alteredSession = (await values()).session;
		alteredSession.limitations = ['altered'];
		changed[1] = new File([JSON.stringify(alteredSession)], 'session.json');
		await expect(loadBundleFiles(changed, 'local-directory')).rejects.toMatchObject({
			state: 'INVALID_CHECKSUM'
		});
	});
	it('rejects altered fingerprint', async () => {
		const bundle = await values();
		bundle.manifest.bundle_fingerprint = '0'.repeat(64);
		expect(await validateFingerprint(bundle.manifest)).toBe(false);
	});
});
