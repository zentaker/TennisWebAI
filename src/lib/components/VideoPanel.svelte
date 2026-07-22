<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { SourceVideoReference, VideoAttachmentState } from '$lib/bundle';
	import { createVideoSelection } from '$lib/media/videoSelection';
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
	let selection = $derived(
		reference ? createVideoSelection(reference, onstate, (value) => (url = value)) : undefined
	);
	async function attach(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (!file || !selection) return;
		await selection.select(file);
	}
	onDestroy(() => {
		selection?.destroy();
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
			{#if reference}<small
					>Video esperado: {reference.display_name}<br />SHA esperado: {reference.sha256}</small
				>{/if}
			<p>El video fuente es externo y no está adjunto.</p>
		</div>{/if}
	{#if attachmentState === 'MATCHED'}<p class="matched">
			Video adjunto correctamente. La sincronización temporal se implementará en Stage 1.
		</p>{/if}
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
	.placeholder small {
		max-width: 28rem;
		overflow-wrap: anywhere;
		font-size: 0.65rem;
	}
	.matched {
		position: absolute;
		margin: -2rem 1rem 0;
		color: var(--success);
		font-size: 0.7rem;
	}
	video {
		width: 100%;
		height: calc(100% - 3rem);
		background: #020508;
	}
</style>
