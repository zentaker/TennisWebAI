<script lang="ts">
	import type { AnalysisBundleManifestV1, SessionV1 } from '$lib/bundle';
	import StatusBadge from './StatusBadge.svelte';
	let { manifest, session }: { manifest?: AnalysisBundleManifestV1; session?: SessionV1 } =
		$props();
</script>

<header>
	<div>
		<span class="brand">TennisWebAI</span><span class="divider">·</span><span>Session Analyzer</span
		>
	</div>
	{#if manifest && session}<div class="meta">
			<span>{manifest.session_id}</span><span>{manifest.processing_profile}</span><span
				>{manifest.surface}</span
			><StatusBadge label="Bundle VALID" tone="success" />
		</div>{/if}
</header>

<style>
	header {
		min-height: 3.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0 1rem;
		background: var(--surface-strong);
		border-bottom: 1px solid var(--border);
	}
	.brand {
		color: var(--accent);
		font-weight: 800;
	}
	.divider {
		margin: 0 0.45rem;
		color: var(--text-secondary);
	}
	.meta {
		display: flex;
		gap: 0.7rem;
		align-items: center;
		font-size: 0.8rem;
		color: var(--text-secondary);
	}
</style>
