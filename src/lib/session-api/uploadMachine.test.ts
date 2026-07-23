import { describe, expect, it, vi } from 'vitest';
import { SessionApiError } from './errors';
import {
	UploadMachine,
	validateVideoFile,
	type UploadWorkflowDependencies
} from './uploadMachine.svelte';
import { toSessionUiError } from './uiError';

const session = {
	id: '11111111-1111-4111-8111-111111111111',
	title: 'Test',
	status: 'DRAFT' as const,
	processing_profile: 'STANDARD' as const,
	surface: 'unknown' as const,
	created_at: '2026-01-01T00:00:00Z',
	updated_at: '2026-01-01T00:00:00Z'
};
const presigned = {
	video_id: '22222222-2222-4222-8222-222222222222',
	object_key: 'private',
	upload_url: 'http://localhost/upload?secret=redacted',
	method: 'PUT',
	required_headers: { 'Content-Type': 'video/mp4' },
	expires_at: '2099-01-01T00:00:00Z'
};
const file = () => new File(['abc'], 'clip.mp4', { type: 'video/mp4' });
const digest = 'a'.repeat(64);
const input = {
	title: 'Test',
	processing_profile: 'STANDARD' as const,
	surface: 'unknown' as const
};

function dependencies() {
	const value = {
		hash: vi.fn<UploadWorkflowDependencies['hash']>(() => ({
			promise: Promise.resolve(digest),
			terminate: vi.fn()
		})),
		createSession: vi.fn<UploadWorkflowDependencies['createSession']>(async () => session),
		initiateUpload: vi.fn<UploadWorkflowDependencies['initiateUpload']>(async () => presigned),
		put: vi.fn<UploadWorkflowDependencies['put']>(() => ({
			promise: Promise.resolve(),
			abort: vi.fn()
		})),
		completeUpload: vi.fn<UploadWorkflowDependencies['completeUpload']>(async () => ({})),
		getSession: vi.fn<UploadWorkflowDependencies['getSession']>(async () => session),
		now: vi.fn(() => Date.now())
	} satisfies UploadWorkflowDependencies;
	return value;
}

describe('operation-specific upload recovery', () => {
	it('rejects an oversized file before hashing or session creation', async () => {
		const deps = dependencies();
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 1);
		expect(machine.uiError?.code).toBe('VIDEO_SIZE_EXCEEDED');
		expect(deps.hash).not.toHaveBeenCalled();
		expect(deps.createSession).not.toHaveBeenCalled();
	});
	it('retries hashing before a session exists', async () => {
		const deps = dependencies();
		deps.hash.mockReturnValueOnce({
			promise: Promise.reject(new Error('HASH_FAILED')),
			terminate: vi.fn()
		});
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 10);
		expect(machine.uiError?.retryOperation).toBe('HASHING');
		await machine.retry();
		expect(deps.hash).toHaveBeenCalledTimes(2);
		expect(machine.operation).toBe('COMPLETE');
	});
	it('retries create once and never duplicates the session', async () => {
		const deps = dependencies();
		deps.createSession.mockRejectedValueOnce(new Error('CREATE_FAILED'));
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 10);
		await machine.retry();
		await machine.start(input, file(), 10);
		expect(deps.createSession).toHaveBeenCalledTimes(2);
		expect(machine.sessionId).toBe(session.id);
	});
	it('retries initiate on the same session without another create', async () => {
		const deps = dependencies();
		deps.initiateUpload.mockRejectedValueOnce(new Error('STORAGE_SIGNING_FAILED'));
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 10);
		await machine.retry();
		expect(deps.createSession).toHaveBeenCalledTimes(1);
		expect(deps.initiateUpload).toHaveBeenCalledTimes(2);
		expect(deps.initiateUpload.mock.calls[0][0]).toBe(deps.initiateUpload.mock.calls[1][0]);
	});
	it('retries PUT with the same in-memory URL', async () => {
		const deps = dependencies();
		deps.put.mockReturnValueOnce({
			promise: Promise.reject(new Error('UPLOAD_NETWORK_ERROR')),
			abort: vi.fn()
		});
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 10);
		await machine.retry();
		expect(deps.put).toHaveBeenCalledTimes(2);
		expect(deps.put.mock.calls[0][1]).toBe(deps.put.mock.calls[1][1]);
		expect(deps.createSession).toHaveBeenCalledTimes(1);
	});
	it('retries completion without repeating PUT', async () => {
		const deps = dependencies();
		deps.completeUpload.mockRejectedValueOnce(new Error('UPLOAD_METADATA_MISMATCH'));
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 10);
		await machine.retry();
		expect(deps.put).toHaveBeenCalledTimes(1);
		expect(deps.completeUpload).toHaveBeenCalledTimes(2);
	});
	it('retries verification without repeating completion', async () => {
		const deps = dependencies();
		deps.getSession.mockRejectedValueOnce(new Error('VERIFY_FAILED'));
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 10);
		await machine.retry();
		expect(deps.put).toHaveBeenCalledTimes(1);
		expect(deps.completeUpload).toHaveBeenCalledTimes(1);
		expect(deps.getSession).toHaveBeenCalledTimes(2);
	});
	it('fails closed when the presigned URL has expired', async () => {
		const deps = dependencies();
		deps.initiateUpload.mockResolvedValue({ ...presigned, expires_at: '2000-01-01T00:00:00Z' });
		const machine = new UploadMachine(deps);
		await machine.start(input, file(), 10);
		expect(machine.operation).toBe('RECOVERY_UNAVAILABLE');
		expect(machine.uiError?.code).toBe('UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1');
		expect(deps.put).not.toHaveBeenCalled();
	});
	it('aborts an active XHR and clears memory when destroyed', async () => {
		const deps = dependencies();
		const abort = vi.fn();
		deps.put.mockReturnValue({ promise: new Promise(() => undefined), abort });
		const machine = new UploadMachine(deps);
		void machine.start(input, file(), 10);
		await vi.waitFor(() => expect(deps.put).toHaveBeenCalled());
		machine.destroy();
		expect(abort).toHaveBeenCalledTimes(1);
	});
	it('preserves API code and request ID for sanitary UI details', () => {
		const error = toSessionUiError(
			new SessionApiError(413, 'VIDEO_SIZE_EXCEEDED', 'too large', {}, 'req-413'),
			'CREATING_SESSION'
		);
		expect(error).toMatchObject({
			code: 'VIDEO_SIZE_EXCEEDED',
			requestId: 'req-413',
			retryOperation: 'CREATING_SESSION'
		});
		expect(error.message).not.toContain('http');
	});
	it('validates both extension and MIME', () => {
		expect(validateVideoFile(file())).toBe('video/mp4');
		expect(() => validateVideoFile(new File(['x'], 'clip.mp4', { type: 'text/plain' }))).toThrow(
			'INVALID_VIDEO_FILE'
		);
	});
});
