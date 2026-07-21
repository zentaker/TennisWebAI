export function hashVideo(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const worker = new Worker(new URL('../workers/sha256.worker.ts', import.meta.url), {
			type: 'module'
		});
		worker.onmessage = (event: MessageEvent<{ digest?: string; error?: string }>) => {
			worker.terminate();
			if (event.data.digest) resolve(event.data.digest);
			else reject(new Error(event.data.error));
		};
		worker.onerror = (event) => {
			worker.terminate();
			reject(event.error);
		};
		worker.postMessage(file);
	});
}
