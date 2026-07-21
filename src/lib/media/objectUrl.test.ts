import { afterEach, describe, expect, it, vi } from 'vitest';
import { replaceObjectUrl } from './objectUrl';
describe('object URL lifecycle', () => {
	afterEach(() => vi.restoreAllMocks());
	it('revokes the replaced URL', () => {
		const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
		vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:new');
		expect(replaceObjectUrl('blob:old', new Blob())).toBe('blob:new');
		expect(revoke).toHaveBeenCalledWith('blob:old');
	});
});
