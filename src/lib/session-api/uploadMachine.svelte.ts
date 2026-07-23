import type { UploadResponse, VideoContentType } from './types';
import { uploadDirect, type UploadProgress } from './uploadTransport';

export type UploadPhase =
	| 'idle'
	| 'hashing'
	| 'creating'
	| 'preparing'
	| 'uploading'
	| 'confirming'
	| 'complete'
	| 'failed'
	| 'recovery-unavailable';

export class UploadMachine {
	phase = $state<UploadPhase>('idle');
	progress = $state<UploadProgress>({ loaded: 0, total: 0, percent: 0 });
	error = $state('');
	private presigned: UploadResponse | null = null;
	private activeAbort: (() => void) | null = null;

	setPresigned(response: UploadResponse) {
		this.presigned = response;
		this.phase = 'preparing';
	}

	async upload(file: File) {
		if (!this.presigned) {
			this.phase = 'recovery-unavailable';
			this.error = 'UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1';
			return false;
		}
		if (new Date(this.presigned.expires_at).getTime() <= Date.now()) {
			this.clearSensitiveState();
			this.phase = 'recovery-unavailable';
			this.error = 'UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1';
			return false;
		}
		this.phase = 'uploading';
		this.error = '';
		const transport = uploadDirect(file, this.presigned, (progress) => (this.progress = progress));
		this.activeAbort = transport.abort;
		try {
			await transport.promise;
			return true;
		} catch (error) {
			this.phase = 'failed';
			this.error = error instanceof Error ? error.message : 'UPLOAD_FAILED';
			return false;
		} finally {
			this.activeAbort = null;
		}
	}

	complete() {
		this.clearSensitiveState();
		this.phase = 'complete';
	}

	get videoId() {
		return this.presigned?.video_id ?? null;
	}

	clearSensitiveState() {
		this.presigned = null;
	}

	destroy() {
		this.activeAbort?.();
		this.clearSensitiveState();
	}
}

export const validateVideoFile = (file: File): VideoContentType => {
	const extension = file.name.toLowerCase().split('.').pop();
	const expected =
		extension === 'mp4' ? 'video/mp4' : extension === 'mov' ? 'video/quicktime' : null;
	if (!expected || file.type !== expected || file.size <= 0) throw new Error('INVALID_VIDEO_FILE');
	return expected;
};
