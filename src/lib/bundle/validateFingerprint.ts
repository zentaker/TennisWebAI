import type { AnalysisBundleManifestV1 } from './types';
import { sha256 } from './validateChecksums';

function compareCodePoints(left: string, right: string): number {
	const a = [...left].map((character) => character.codePointAt(0) ?? 0);
	const b = [...right].map((character) => character.codePointAt(0) ?? 0);
	for (let index = 0; index < Math.min(a.length, b.length); index += 1) {
		if (a[index] !== b[index]) return a[index] - b[index];
	}
	return a.length - b.length;
}

function pythonString(value: string): string {
	const json = JSON.stringify(value);
	let result = '';
	for (let index = 0; index < json.length; index += 1) {
		const codeUnit = json.charCodeAt(index);
		result += codeUnit > 0x7f ? `\\u${codeUnit.toString(16).padStart(4, '0')}` : json[index];
	}
	return result;
}

export function canonicalJson(value: unknown): string {
	if (value === null) return 'null';
	if (typeof value === 'string') return pythonString(value);
	if (typeof value === 'boolean') return value ? 'true' : 'false';
	if (typeof value === 'number' && Number.isSafeInteger(value)) return JSON.stringify(value);
	if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
	if (typeof value === 'object') {
		return `{${Object.entries(value)
			.filter(([, item]) => item !== undefined)
			.sort(([left], [right]) => compareCodePoints(left, right))
			.map(([key, item]) => `${pythonString(key)}:${canonicalJson(item)}`)
			.join(',')}}`;
	}
	throw new TypeError(`Unsupported canonical JSON value: ${typeof value}`);
}

export async function calculateBundleFingerprint(
	manifest: AnalysisBundleManifestV1
): Promise<string> {
	const manifestWithoutFingerprint: Partial<AnalysisBundleManifestV1> = { ...manifest };
	delete manifestWithoutFingerprint.bundle_fingerprint;
	const payload = {
		manifest: manifestWithoutFingerprint,
		checksums: manifest.checksums,
		source_video_sha256: manifest.source_video.sha256
	};
	return sha256(new TextEncoder().encode(`${canonicalJson(payload)}\n`).buffer);
}

export async function validateFingerprint(manifest: AnalysisBundleManifestV1) {
	return Boolean(
		manifest.bundle_fingerprint &&
		(await calculateBundleFingerprint(manifest)) === manifest.bundle_fingerprint
	);
}
