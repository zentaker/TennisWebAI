import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SourceVideoReference, VideoAttachmentState } from '$lib/bundle';
import { createVideoSelection } from './videoSelection';

const reference: SourceVideoReference = {
	display_name: 'fixture.mp4',
	sha256: 'a'.repeat(64),
	format: 'mp4',
	size_bytes: 1,
	storage: 'external'
};

function video(name = 'fixture.mp4') {
	return new File(['video'], name, { type: 'video/mp4' });
}

describe('video selection lifecycle', () => {
	beforeEach(() => {
		vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:matched');
		vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
	});
	afterEach(() => vi.restoreAllMocks());

	it('creates an object URL only for MATCHED', async () => {
		const states: VideoAttachmentState[] = [];
		const urls: Array<string | null> = [];
		const selection = createVideoSelection(
			reference,
			(state) => states.push(state),
			(url) => urls.push(url),
			async () => ({ state: 'MATCHED' })
		);
		await selection.select(video());
		expect(states).toEqual(['HASHING', 'MATCHED']);
		expect(urls.at(-1)).toBe('blob:matched');
	});

	it('revokes a matched URL before a name mismatch', async () => {
		const states: VideoAttachmentState[] = [];
		const selection = createVideoSelection(
			reference,
			(state) => states.push(state),
			() => undefined,
			async () => ({ state: 'MATCHED' })
		);
		await selection.select(video());
		await selection.select(video('wrong.mp4'));
		expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:matched');
		expect(states.at(-1)).toBe('NAME_MISMATCH');
	});

	it('revokes a matched URL before a checksum mismatch', async () => {
		let call = 0;
		const states: VideoAttachmentState[] = [];
		const selection = createVideoSelection(
			reference,
			(state) => states.push(state),
			() => undefined,
			async () => ({ state: call++ === 0 ? 'MATCHED' : 'CHECKSUM_MISMATCH' })
		);
		await selection.select(video());
		await selection.select(video());
		expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:matched');
		expect(states.at(-1)).toBe('CHECKSUM_MISMATCH');
	});

	it('lets only the latest asynchronous selection win', async () => {
		const resolvers: Array<(value: { state: VideoAttachmentState }) => void> = [];
		const validate = () =>
			new Promise<{ state: VideoAttachmentState }>((resolve) => resolvers.push(resolve));
		const states: VideoAttachmentState[] = [];
		const selection = createVideoSelection(
			reference,
			(state) => states.push(state),
			() => undefined,
			validate
		);
		const first = selection.select(video());
		const second = selection.select(video());
		resolvers[0]({ state: 'MATCHED' });
		await first;
		expect(URL.createObjectURL).not.toHaveBeenCalled();
		resolvers[1]({ state: 'CHECKSUM_MISMATCH' });
		await second;
		expect(states.at(-1)).toBe('CHECKSUM_MISMATCH');
	});

	it('revokes its current URL on destroy', async () => {
		const selection = createVideoSelection(
			reference,
			() => undefined,
			() => undefined,
			async () => ({ state: 'MATCHED' })
		);
		await selection.select(video());
		selection.destroy();
		expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:matched');
	});
});
