import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AnalysisBundleManifestV1, RalliesV1, SessionV1 } from './types';
import { loadBundleFiles, normalizeBundlePath } from './loadLocalFiles';
import { calculateBundleFingerprint, validateFingerprint } from './validateFingerprint';
import { validateConsistency } from './validateConsistency';
import { validateSchemas } from './validateSchemas';
import { getOverlayCapabilities } from '$lib/visualization/overlayCapabilities';
import { fingerprintVectors } from './fingerprintVectors';
import { validateChecksums } from './validateChecksums';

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

function withPath(name: string, path: string, contents = '{}') {
	const file = new File([contents], name);
	Object.defineProperty(file, 'webkitRelativePath', { value: path });
	return file;
}

describe('frozen Stage 0B bundle', () => {
	it('validates schemas and frozen fingerprint', async () => {
		const bundle = await values();
		expect(validateSchemas(bundle)).toEqual([]);
		expect(await calculateBundleFingerprint(bundle.manifest)).toBe(fingerprintVectors.fixture);
		expect(await validateFingerprint(bundle.manifest)).toBe(true);
	});
	it('matches Core Unicode and key-order fingerprint vectors', async () => {
		const displayName = (await values()).manifest;
		displayName.source_video.display_name = 'sesión_ñ_🎾.mp4';
		expect(await calculateBundleFingerprint(displayName)).toBe(
			fingerprintVectors.unicodeDisplayName
		);
		const capability = (await values()).manifest;
		capability.capabilities.push('precisión_área_🎾');
		expect(await calculateBundleFingerprint(capability)).toBe(fingerprintVectors.unicodeCapability);
		const ordered = (await values()).manifest;
		ordered.files = Object.fromEntries(Object.entries(ordered.files).reverse());
		ordered.checksums = Object.fromEntries(Object.entries(ordered.checksums).reverse());
		expect(await calculateBundleFingerprint(ordered)).toBe(fingerprintVectors.nestedKeyOrder);
	});
	it('preserves normalized nested bundle paths', () => {
		expect(normalizeBundlePath(withPath('rally.mp4', 'bundle/clips/rally_001.mp4'))).toBe(
			'clips/rally_001.mp4'
		);
		expect(normalizeBundlePath(withPath('image.jpg', 'bundle/thumbnails/rally_001.jpg'))).toBe(
			'thumbnails/rally_001.jpg'
		);
		expect(normalizeBundlePath(withPath('manifest.json', 'bundle/manifest.json'))).toBe(
			'manifest.json'
		);
		expect(normalizeBundlePath(withPath('file.json', 'bundle/bundle/file.json'))).toBe(
			'bundle/file.json'
		);
	});
	it('uses basename for individually selected files', () => {
		expect(normalizeBundlePath(new File(['{}'], 'manifest.json'))).toBe('manifest.json');
	});
	it('rejects duplicate normalized paths', async () => {
		await expect(
			loadBundleFiles(
				[withPath('session.json', 'a/session.json'), withPath('session.json', 'b/session.json')],
				'local-directory'
			)
		).rejects.toMatchObject({ state: 'DUPLICATE_FILE_PATH' });
	});
	it.each([
		'/bundle/manifest.json',
		'bundle/../manifest.json',
		'C:\\bundle\\manifest.json',
		'bundle//manifest.json'
	])('rejects unsafe path %s', (path) =>
		expect(() => normalizeBundlePath(withPath('manifest.json', path))).toThrowError(
			/Unsafe bundle file path/
		)
	);
	it('validates correct sizes and checksums', async () => {
		const bundle = await values();
		const loaded = await files();
		const map = new Map(
			await Promise.all(
				loaded
					.filter((file) => file.name !== 'manifest.json')
					.map(async (file) => [file.name, new Uint8Array(await file.arrayBuffer())] as const)
			)
		);
		expect(await validateChecksums(bundle.manifest, map)).toEqual([]);
	});
	it('detects incorrect size even when checksum is correct', async () => {
		const bundle = await values();
		bundle.manifest.files.session.size_bytes += 1;
		const loaded = await files();
		const map = new Map(
			await Promise.all(
				loaded
					.filter((file) => file.name !== 'manifest.json')
					.map(async (file) => [file.name, new Uint8Array(await file.arrayBuffer())] as const)
			)
		);
		expect((await validateChecksums(bundle.manifest, map)).map((issue) => issue.code)).toContain(
			'SIZE_MISMATCH'
		);
	});
	it('allows an absent optional declared file', async () => {
		const bundle = await values();
		bundle.manifest.files.optional = {
			...bundle.manifest.files.session,
			path: 'optional.json',
			required: false,
			size_bytes: 10
		};
		const loaded = await files();
		const map = new Map(
			await Promise.all(
				loaded
					.filter((file) => file.name !== 'manifest.json')
					.map(async (file) => [file.name, new Uint8Array(await file.arrayBuffer())] as const)
			)
		);
		expect(await validateChecksums(bundle.manifest, map)).toEqual([]);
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
