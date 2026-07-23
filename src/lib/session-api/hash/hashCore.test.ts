import { describe, expect, it, vi } from 'vitest';
import { hashBlobIncrementally } from './hashCore';

describe('incremental SHA-256', () => {
	it('matches a known SHA vector and reports chunk progress', async () => {
		const progress = vi.fn();
		const digest = await hashBlobIncrementally(new Blob(['abc']), progress, 1);
		expect(digest).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
		expect(progress).toHaveBeenCalledTimes(3);
		expect(progress.mock.calls.at(-1)?.[0]).toMatchObject({ processed: 3, total: 3, percent: 100 });
	});
});
