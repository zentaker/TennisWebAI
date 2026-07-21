import type { AnalysisBundleManifestV1, BundleValidationIssue } from './types';

export async function sha256(data: ArrayBuffer): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', data);
	return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function validateChecksums(
	manifest: AnalysisBundleManifestV1,
	files: Map<string, Uint8Array>
) {
	const issues: BundleValidationIssue[] = [];
	for (const entry of Object.values(manifest.files)) {
		if (entry.required && !files.has(entry.path))
			issues.push({
				code: 'MISSING_FILE',
				file: entry.path,
				message: `Required file missing: ${entry.path}`
			});
	}
	for (const entry of Object.values(manifest.files)) {
		const bytes = files.get(entry.path);
		if (bytes && bytes.byteLength !== entry.size_bytes) {
			issues.push({
				code: 'SIZE_MISMATCH',
				file: entry.path,
				message: `Size mismatch: ${entry.path}`
			});
		}
	}
	for (const [path, expected] of Object.entries(manifest.checksums)) {
		const bytes = files.get(path);
		if (!bytes) {
			issues.push({
				code: 'MISSING_FILE',
				file: path,
				message: `Checksummed file missing: ${path}`
			});
		} else if ((await sha256(new Uint8Array(bytes).buffer)) !== expected) {
			issues.push({ code: 'CHECKSUM_MISMATCH', file: path, message: `Checksum mismatch: ${path}` });
		}
	}
	return issues;
}
