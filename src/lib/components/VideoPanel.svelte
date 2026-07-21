<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { SourceVideoReference, VideoAttachmentState } from '$lib/bundle';
	import { replaceObjectUrl } from '$lib/media/objectUrl';
	import { validateVideoAttachment } from '$lib/media/videoAttachment';
	let {
		reference,
		attachmentState = 'NOT_ATTACHED',
		onstate
	}: {
		reference?: SourceVideoReference;
		attachmentState?: VideoAttachmentState;
		onstate: (state: VideoAttachmentState) => void;
	} = $props();
	let url = $state<string | null>(null);
	async function attach(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (!file || !reference) return;
		onstate('HASHING');
		const result = await validateVideoAttachment(file, reference);
		onstate(result.state);
		if (result.state === 'MATCHED') url = replaceObjectUrl(url, file);
	}
	onDestroy(() => {
		replaceObjectUrl(url);
	});
</script>

<section aria-label="Video panel">
	<div class="title">
		<h2>Video</h2>
		<label
			>Adjuntar .mp4 o .mov<input
				type="file"
				accept=".mp4,.mov,video/mp4,video/quicktime"
				onchange={attach}
			/></label
		>
	</div>
	{#if url}<video src={url} controls aria-label="Attached source video"
			><track kind="captions" srclang="en" label="No captions available" /></video
		>{:else}<div class="placeholder">
			<strong>Source video · {attachmentState}</strong>
			<p>El video fuente es externo y no está adjunto.</p>
		</div>{/if}
</section>

<style>
	section {
		height: 100%;
	}
	.title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.65rem 1rem;
		border-bottom: 1px solid var(--border);
	}
	h2 {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0;
	}
	label {
		font-size: 0.75rem;
		color: var(--accent);
		cursor: pointer;
	}
	input {
		position: absolute;
		opacity: 0;
		width: 1px;
	}
	.placeholder {
		height: calc(100% - 3rem);
		display: grid;
		place-content: center;
		text-align: center;
		color: var(--text-secondary);
	}
	.placeholder p {
		margin: 0.35rem 0;
	}
	video {
		width: 100%;
		height: calc(100% - 3rem);
		background: #020508;
	}
</style>
