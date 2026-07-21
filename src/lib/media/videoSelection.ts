import type { SourceVideoReference, VideoAttachmentState } from '$lib/bundle';
import { replaceObjectUrl } from './objectUrl';
import { validateVideoAttachment, validateVideoMetadata } from './videoAttachment';

type Validation = typeof validateVideoAttachment;

export function createVideoSelection(
	reference: SourceVideoReference,
	onstate: (state: VideoAttachmentState) => void,
	onurl: (url: string | null) => void,
	validate: Validation = validateVideoAttachment
) {
	let selection = 0;
	let currentUrl: string | null = null;

	function clearUrl() {
		currentUrl = replaceObjectUrl(currentUrl);
		onurl(null);
	}

	return {
		async select(file: File) {
			const token = ++selection;
			clearUrl();
			const metadataState = validateVideoMetadata(file, reference);
			if (metadataState) {
				onstate(metadataState);
				return;
			}
			onstate('HASHING');
			const result = await validate(file, reference);
			if (token !== selection) return;
			onstate(result.state);
			if (result.state === 'MATCHED') {
				currentUrl = replaceObjectUrl(null, file);
				onurl(currentUrl);
			}
		},
		destroy() {
			selection += 1;
			clearUrl();
		}
	};
}
