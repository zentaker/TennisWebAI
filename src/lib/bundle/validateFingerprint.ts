import type { AnalysisBundleManifestV1 } from './types';
import { sha256 } from './validateChecksums';

function canonical(value: unknown): unknown {
	if (Array.isArray(value)) return value.map(canonical);
	if (value && typeof value === 'object')
		return Object.fromEntries(
			Object.entries(value)
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([key, item]) => [key, canonical(item)])
		);
	return value;
}

export async function calculateBundleFingerprint(
	manifest: AnalysisBundleManifestV1
): Promise<string> {
	const manifestWithoutFingerprint: Partial<AnalysisBundleManifestV1> = { ...manifest };
	delete manifestWithoutFingerprint.bundle_fingerprint;
	const payload = canonical({
		manifest: manifestWithoutFingerprint,
		checksums: manifest.checksums,
		source_video_sha256: manifest.source_video.sha256
	});
	return sha256(new TextEncoder().encode(`${JSON.stringify(payload)}\n`).buffer);
}

export async function validateFingerprint(manifest: AnalysisBundleManifestV1) {
	return Boolean(
		manifest.bundle_fingerprint &&
		(await calculateBundleFingerprint(manifest)) === manifest.bundle_fingerprint
	);
}
