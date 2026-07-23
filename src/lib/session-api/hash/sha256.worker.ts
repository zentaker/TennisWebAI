/// <reference lib="webworker" />
import { hashBlobIncrementally } from './hashCore';

self.onmessage = async (event: MessageEvent<{ file: File }>) => {
	try {
		const sha256 = await hashBlobIncrementally(event.data.file, (progress) =>
			self.postMessage({ type: 'progress', progress })
		);
		self.postMessage({ type: 'complete', sha256 });
	} catch {
		self.postMessage({ type: 'error', message: 'HASH_FAILED' });
	}
};
