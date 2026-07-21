import type { SourceVideoReference, VideoAttachmentState } from '$lib/bundle';
import { hashVideo } from './videoChecksum';

export function validateVideoMetadata(
	file: File,
	reference: SourceVideoReference
): VideoAttachmentState | null {
	if (!['video/mp4', 'video/quicktime'].includes(file.type) && !/\.(mp4|mov)$/i.test(file.name))
		return 'UNSUPPORTED_FORMAT';
	if (file.name !== reference.display_name) return 'NAME_MISMATCH';
	return null;
}

export async function validateVideoAttachment(
	file: File,
	reference: SourceVideoReference
): Promise<{ state: VideoAttachmentState; digest?: string }> {
	const metadataState = validateVideoMetadata(file, reference);
	if (metadataState) return { state: metadataState };
	try {
		const digest = await hashVideo(file);
		return { state: digest === reference.sha256 ? 'MATCHED' : 'CHECKSUM_MISMATCH', digest };
	} catch {
		return { state: 'ATTACHMENT_ERROR' };
	}
}
