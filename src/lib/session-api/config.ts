import { env } from '$env/dynamic/public';

export const DEFAULT_PUBLIC_MAX_VIDEO_BYTES = 2_000_000_000;

export const resolvePublicMaxVideoBytes = (value = env.PUBLIC_MAX_VIDEO_BYTES): number => {
	if (!value) return DEFAULT_PUBLIC_MAX_VIDEO_BYTES;
	const parsed = Number(value);
	return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : DEFAULT_PUBLIC_MAX_VIDEO_BYTES;
};

export const publicSessionConfig = {
	maxVideoBytes: resolvePublicMaxVideoBytes()
};

export const formatByteLimit = (bytes: number) => `${(bytes / 1_000_000_000).toLocaleString()} GB`;
