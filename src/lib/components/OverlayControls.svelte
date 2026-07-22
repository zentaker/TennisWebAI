<script lang="ts">
	import type { OverlayCapability } from '$lib/bundle';
	let { capabilities }: { capabilities: OverlayCapability[] } = $props();
</script>

<section>
	<h2>Overlay controls</h2>
	<div class="controls">
		{#each capabilities as capability (capability.id)}<label
				><input type="checkbox" disabled={!capability.enabled} /><span
					>{capability.label}<small>Necesita {capability.requiredFile}</small></span
				></label
			>{/each}
	</div>
	{#if capabilities.some((item) => item.dataAvailable)}<p>
			Datos disponibles; overlay sobre video pendiente de Stage 2.
		</p>{/if}
</section>

<style>
	section {
		border-top: 1px solid var(--border);
	}
	h2 {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0;
		padding: 0.65rem 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(4, minmax(10rem, 1fr));
		gap: 0.4rem;
		padding: 0 1rem 0.8rem;
	}
	label {
		display: flex;
		gap: 0.45rem;
		align-items: flex-start;
		font-size: 0.75rem;
		color: var(--text-secondary);
	}
	small {
		display: block;
		font-size: 0.62rem;
		margin-top: 0.1rem;
		color: color-mix(in srgb, var(--text-secondary), transparent 25%);
	}
	input:disabled {
		opacity: 0.45;
	}
	p {
		margin: 0 1rem 0.7rem;
		color: var(--warning);
		font-size: 0.72rem;
	}
	@media (max-width: 900px) {
		.controls {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
