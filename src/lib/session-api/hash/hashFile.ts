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
		worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
			if (data.type === 'progress') onProgress(data.progress);
			if (data.type === 'complete') {
				worker.terminate();
				resolve(data.sha256);
			}
			if (data.type === 'error') {
				worker.terminate();
				reject(new Error(data.message));
			}
		};
		worker.onerror = () => reject(new Error('HASH_WORKER_FAILED'));
		worker.postMessage({ file });
	});
	return { promise, terminate: () => worker.terminate() };
};
