import { describe, expect, it, vi } from 'vitest';
vi.mock('$env/dynamic/public', () => ({ env: {} }));
import { DEFAULT_PUBLIC_MAX_VIDEO_BYTES, resolvePublicMaxVideoBytes } from './config';

describe('public upload limit', () => {
	it('matches the Core local default', () =>
		expect(DEFAULT_PUBLIC_MAX_VIDEO_BYTES).toBe(2_000_000_000));
	it('accepts a positive integer', () => expect(resolvePublicMaxVideoBytes('123456')).toBe(123456));
	it.each(['0', '-1', '1.5', 'invalid'])('fails safely to the default for %s', (value) =>
		expect(resolvePublicMaxVideoBytes(value)).toBe(2_000_000_000)
	);
});
