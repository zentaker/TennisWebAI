import type { HashProgress } from './hash/hashCore';
import type {
	Session,
	SessionCreate,
	UploadComplete,
	UploadResponse,
	VideoContentType
} from './types';
import type { SessionUiError } from './uiError';
import { toSessionUiError } from './uiError';
import type { UploadProgress } from './uploadTransport';

export type UploadOperation =
	| 'VALIDATING'
	| 'HASHING'
	| 'CREATING_SESSION'
	| 'INITIATING_UPLOAD'
	| 'UPLOADING_BYTES'
	| 'COMPLETING_UPLOAD'
	| 'VERIFYING_SESSION'
	| 'COMPLETE'
	| 'FAILED'
	| 'RECOVERY_UNAVAILABLE';

type HashTask = { promise: Promise<string>; terminate: () => void };
type UploadTask = { promise: Promise<void>; abort: () => void };
export type UploadWorkflowDependencies = {
	hash: (file: File, progress: (value: HashProgress) => void) => HashTask;
	createSession: (input: SessionCreate) => Promise<Session>;
	initiateUpload: (sessionId: string, file: File, sha256: string) => Promise<UploadResponse>;
	put: (
		file: File,
		response: UploadResponse,
		progress: (value: UploadProgress) => void
	) => UploadTask;
	completeUpload: (
		sessionId: string,
		videoId: string,
		metadata: UploadComplete
	) => Promise<unknown>;
	getSession: (sessionId: string) => Promise<Session>;
	now?: () => number;
};

export class UploadMachine {
	operation = $state<UploadOperation>('VALIDATING');
	progress = $state<UploadProgress>({ loaded: 0, total: 0, percent: 0 });
	hashProgress = $state<HashProgress>({ processed: 0, total: 0, percent: 0, bytesPerSecond: 0 });
	uiError = $state<SessionUiError | null>(null);
	sessionId = $state('');
	videoId = $state('');
	private file: File | null = null;
	private sha256 = '';
	private input: SessionCreate | null = null;
	private contentType: VideoContentType | null = null;
	private presigned: UploadResponse | null = null;
	private hashTask: HashTask | null = null;
	private uploadTask: UploadTask | null = null;
	private destroyed = false;

	constructor(private readonly dependencies: UploadWorkflowDependencies) {}

	get canStart() {
		return !this.sessionId && !this.busy;
	}

	get busy() {
		return [
			'HASHING',
			'CREATING_SESSION',
			'INITIATING_UPLOAD',
			'UPLOADING_BYTES',
			'COMPLETING_UPLOAD',
			'VERIFYING_SESSION'
		].includes(this.operation);
	}

	async start(input: SessionCreate, file: File, maxBytes: number) {
		if (!this.canStart) return;
		this.operation = 'VALIDATING';
		this.uiError = null;
		try {
			this.contentType = validateVideoFile(file);
			if (file.size > maxBytes) throw new Error('VIDEO_SIZE_EXCEEDED');
			this.input = input;
			this.file = file;
			await this.runHash();
		} catch (error) {
			this.fail(error, 'VALIDATING');
		}
	}

	async retry() {
		const operation = this.uiError?.retryOperation;
		if (operation === 'HASHING') return this.runHash();
		if (operation === 'CREATING_SESSION') return this.runCreate();
		if (operation === 'INITIATING_UPLOAD') return this.runInitiate();
		if (operation === 'UPLOADING_BYTES') return this.runPut();
		if (operation === 'COMPLETING_UPLOAD') return this.runComplete();
		if (operation === 'VERIFYING_SESSION') return this.runVerify();
	}

	private async runHash() {
		if (!this.file) return;
		this.operation = 'HASHING';
		this.uiError = null;
		try {
			this.hashTask = this.dependencies.hash(this.file, (value) => {
				if (!this.destroyed) this.hashProgress = value;
			});
			this.sha256 = await this.hashTask.promise;
			this.hashTask = null;
			if (!/^[0-9a-f]{64}$/.test(this.sha256)) throw new Error('INVALID_SHA');
			if (!this.destroyed) await this.runCreate();
		} catch (error) {
			if (!this.destroyed) this.fail(error, 'HASHING');
		}
	}

	private async runCreate() {
		if (!this.input) return;
		if (this.sessionId) return this.runInitiate();
		this.operation = 'CREATING_SESSION';
		this.uiError = null;
		try {
			const session = await this.dependencies.createSession(this.input);
			if (this.destroyed) return;
			this.sessionId = session.id;
			await this.runInitiate();
		} catch (error) {
			if (!this.destroyed) this.fail(error, 'CREATING_SESSION');
		}
	}

	private async runInitiate() {
		if (!this.file || !this.sessionId || !this.sha256) return;
		this.operation = 'INITIATING_UPLOAD';
		this.uiError = null;
		try {
			this.presigned = await this.dependencies.initiateUpload(
				this.sessionId,
				this.file,
				this.sha256
			);
			if (this.destroyed) return;
			this.videoId = this.presigned.video_id;
			await this.runPut();
		} catch (error) {
			if (!this.destroyed) this.fail(error, 'INITIATING_UPLOAD');
		}
	}

	private async runPut() {
		if (!this.file || !this.presigned) return this.recoveryUnavailable();
		if (Date.parse(this.presigned.expires_at) <= (this.dependencies.now?.() ?? Date.now()))
			return this.recoveryUnavailable();
		this.operation = 'UPLOADING_BYTES';
		this.uiError = null;
		try {
			this.uploadTask = this.dependencies.put(this.file, this.presigned, (value) => {
				if (!this.destroyed) this.progress = value;
			});
			await this.uploadTask.promise;
			this.uploadTask = null;
			if (!this.destroyed) await this.runComplete();
		} catch (error) {
			if (!this.destroyed) this.fail(error, 'UPLOADING_BYTES');
		}
	}

	private async runComplete() {
		if (!this.file || !this.sessionId || !this.videoId || !this.contentType) return;
		this.operation = 'COMPLETING_UPLOAD';
		this.uiError = null;
		try {
			await this.dependencies.completeUpload(this.sessionId, this.videoId, {
				size_bytes: this.file.size,
				content_type: this.contentType,
				sha256: this.sha256
			});
			this.presigned = null;
			if (!this.destroyed) await this.runVerify();
		} catch (error) {
			if (!this.destroyed) this.fail(error, 'COMPLETING_UPLOAD');
		}
	}

	private async runVerify() {
		if (!this.sessionId) return;
		this.operation = 'VERIFYING_SESSION';
		this.uiError = null;
		try {
			await this.dependencies.getSession(this.sessionId);
			if (!this.destroyed) {
				this.file = null;
				this.sha256 = '';
				this.operation = 'COMPLETE';
			}
		} catch (error) {
			if (!this.destroyed) this.fail(error, 'VERIFYING_SESSION');
		}
	}

	private fail(error: unknown, retryOperation: UploadOperation) {
		this.operation = 'FAILED';
		this.uiError = toSessionUiError(error, retryOperation);
	}

	private recoveryUnavailable() {
		this.presigned = null;
		this.operation = 'RECOVERY_UNAVAILABLE';
		this.uiError = toSessionUiError(new Error('UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1'));
	}

	destroy() {
		this.destroyed = true;
		this.hashTask?.terminate();
		this.uploadTask?.abort();
		this.hashTask = null;
		this.uploadTask = null;
		this.file = null;
		this.sha256 = '';
		this.presigned = null;
	}
}

export const validateVideoFile = (file: File): VideoContentType => {
	const extension = file.name.toLowerCase().split('.').pop();
	const expected =
		extension === 'mp4' ? 'video/mp4' : extension === 'mov' ? 'video/quicktime' : null;
	if (!expected || file.type !== expected || file.size <= 0) throw new Error('INVALID_VIDEO_FILE');
	return expected;
};
