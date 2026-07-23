import { createSHA256 } from 'hash-wasm';

export type HashProgress = {
	processed: number;
	total: number;
	percent: number;
	bytesPerSecond: number;
};

export async function hashBlobIncrementally(
	blob: Blob,
	onProgress: (progress: HashProgress) => void = () => undefined,
	chunkSize = 4 * 1024 * 1024
): Promise<string> {
	const hasher = await createSHA256();
	const started = performance.now();
	let processed = 0;
	for (let offset = 0; offset < blob.size; offset += chunkSize) {
		const bytes = new Uint8Array(
			await blob.slice(offset, Math.min(offset + chunkSize, blob.size)).arrayBuffer()
		);
		hasher.update(bytes);
		processed += bytes.byteLength;
		const seconds = Math.max((performance.now() - started) / 1000, 0.001);
		onProgress({
			processed,
			total: blob.size,
			percent: blob.size ? Math.round((processed / blob.size) * 100) : 100,
			bytesPerSecond: Math.round(processed / seconds)
		});
	}
	return hasher.digest('hex').toLowerCase();
}
