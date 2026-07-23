import { describe, expect, it } from 'vitest';
import { SessionMediaState } from './media';
import { UploadMachine, validateVideoFile } from './uploadMachine.svelte';

describe('managed upload state', () => {
	it('validates both extension and MIME', () => {
		expect(validateVideoFile(new File(['x'], 'clip.mp4', { type: 'video/mp4' }))).toBe('video/mp4');
		expect(validateVideoFile(new File(['x'], 'clip.mov', { type: 'video/quicktime' }))).toBe(
			'video/quicktime'
		);
		expect(() => validateVideoFile(new File(['x'], 'clip.mp4', { type: 'text/plain' }))).toThrow(
			'INVALID_VIDEO_FILE'
		);
	});

	it('represents recovery unavailable without a persisted URL', async () => {
		const machine = new UploadMachine();
		await expect(machine.upload(new File(['x'], 'clip.mp4', { type: 'video/mp4' }))).resolves.toBe(
			false
		);
		expect(machine.phase).toBe('recovery-unavailable');
		expect(machine.error).toBe('UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1');
	});

	it('refreshes an expired media URL no more than once', async () => {
		const state = new SessionMediaState();
		let requests = 0;
		const loader = async () => {
			requests += 1;
			return {
				download_url: '/media',
				expires_at: new Date(Date.now() + 1000).toISOString(),
				content_type: 'video/mp4' as const,
				size_bytes: 1,
				integrity_status: 'STORAGE_VERIFIED' as const
			};
		};
		await state.refreshOnce(loader);
		await state.refreshOnce(loader);
		expect(requests).toBe(1);
		expect(state.media?.download_url).toBe('/media');
	});
});
