import type { HashProgress } from './hashCore';

type WorkerMessage =
	| { type: 'progress'; progress: HashProgress }
	| { type: 'complete'; sha256: string }
	| { type: 'error'; message: string };

export const hashFile = (
	file: File,
	onProgress: (progress: HashProgress) => void
): { promise: Promise<string>; terminate: () => void } => {
	const worker = new Worker(new URL('./sha256.worker.ts', import.meta.url), { type: 'module' });
	const promise = new Promise<string>((resolve, reject) => {
		let settled = false;
		const cleanup = () => {
			worker.onmessage = null;
			worker.onerror = null;
			worker.terminate();
		};
		const fail = (message: string) => {
			if (settled) return;
			settled = true;
			cleanup();
			reject(new Error(message));
		};
		worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
			if (settled) return;
			if (data.type === 'progress') onProgress(data.progress);
			if (data.type === 'complete') {
				settled = true;
				cleanup();
				resolve(data.sha256);
			}
			if (data.type === 'error') fail(data.message);
		};
		worker.onerror = () => fail('HASH_WORKER_FAILED');
		worker.postMessage({ file });
	});
	return { promise, terminate: () => worker.terminate() };
};
