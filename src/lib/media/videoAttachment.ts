import type { SourceVideoReference, VideoAttachmentState } from '$lib/bundle';
import { hashVideo } from './videoChecksum';

export async function validateVideoAttachment(
	file: File,
	reference: SourceVideoReference
): Promise<{ state: VideoAttachmentState; digest?: string }> {
	if (!['video/mp4', 'video/quicktime'].includes(file.type) && !/\.(mp4|mov)$/i.test(file.name))
		return { state: 'UNSUPPORTED_FORMAT' };
	if (file.name !== reference.display_name) return { state: 'NAME_MISMATCH' };
	try {
		const digest = await hashVideo(file);
		return { state: digest === reference.sha256 ? 'MATCHED' : 'CHECKSUM_MISMATCH', digest };
	} catch {
		return { state: 'ATTACHMENT_ERROR' };
	}
}
