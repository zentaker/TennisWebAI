import type { UploadResponse } from './types';

export type UploadProgress = { loaded: number; total: number; percent: number };

export const uploadDirect = (
	file: File,
	presigned: UploadResponse,
	onProgress: (progress: UploadProgress) => void
): { promise: Promise<void>; abort: () => void } => {
	const xhr = new XMLHttpRequest();
	const promise = new Promise<void>((resolve, reject) => {
		xhr.open(presigned.method, presigned.upload_url);
		for (const [name, value] of Object.entries(presigned.required_headers)) {
			xhr.setRequestHeader(name, value);
		}
		xhr.upload.onprogress = ({ loaded, total }) =>
			onProgress({ loaded, total, percent: total ? Math.round((loaded / total) * 100) : 0 });
		xhr.onload = () => {
			if (xhr.status >= 200 && xhr.status < 300) resolve();
			else reject(new Error(`UPLOAD_FAILED_${xhr.status}`));
		};
		xhr.onerror = () => reject(new Error('UPLOAD_NETWORK_ERROR'));
		xhr.onabort = () => reject(new Error('UPLOAD_ABORTED'));
		xhr.send(file);
	});
	return { promise, abort: () => xhr.abort() };
};
