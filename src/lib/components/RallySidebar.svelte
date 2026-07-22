<script lang="ts">
	import type { RalliesV1 } from '$lib/bundle';
	import EmptyState from './EmptyState.svelte';
	let {
		rallies,
		selected,
		onselect
	}: { rallies?: RalliesV1; selected?: string; onselect: (id: string) => void } = $props();
</script>

<aside>
	<h2>Rally list <span>{rallies?.rallies.length ?? 0}</span></h2>
	{#if rallies?.rallies.length}{#each rallies.rallies as rally (rally.rally_id)}<button
				class:selected={selected === rally.rally_id}
				onclick={() => onselect(rally.rally_id)}
				><strong>Rally {rally.index + 1}</strong><code>{rally.rally_id}</code>
				<dl>
					<dt>Status</dt>
					<dd>{rally.status}</dd>
					<dt>Duración</dt>
					<dd>{rally.duration_seconds.toFixed(3)} s</dd>
					<dt>Frames</dt>
					<dd>{rally.source_start_frame}–{rally.source_end_frame}</dd>
					<dt>Eventos</dt>
					<dd>{rally.event_count}</dd>
					<dt>Observaciones</dt>
					<dd>{rally.ball_observation_count}</dd>
					<dt>Contactos / botes</dt>
					<dd>{rally.contact_count} / {rally.bounce_count}</dd>
					<dt>Confidence</dt>
					<dd>{rally.confidence?.toFixed(3) ?? '—'}</dd>
				</dl>
				<small>{rally.limitations.join(' · ')}</small></button
			>{/each}{:else}<EmptyState
			title="0 rallies"
			message="Esta sesión todavía no contiene rallies analizados."
		/>
		<p>Los datos de rally estarán disponibles después de procesar una sesión.</p>{/if}
</aside>

<style>
	aside {
		height: 100%;
		overflow: auto;
	}
	h2 {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border);
	}
	h2 span {
		float: right;
		color: var(--text-secondary);
	}
	button {
		width: 100%;
		text-align: left;
		border-radius: 0;
		background: transparent;
		color: var(--text-primary);
		padding: 0.8rem;
		border-left: 3px solid transparent;
	}
	button.selected {
		border-left-color: var(--accent);
		background: color-mix(in srgb, var(--accent), transparent 92%);
	}
	code {
		display: block;
		color: var(--accent);
		margin: 0.2rem 0 0.5rem;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.2rem;
		margin: 0;
		font-size: 0.68rem;
	}
	dt {
		color: var(--text-secondary);
	}
	dd {
		margin: 0;
	}
	small,
	p {
		font-size: 0.62rem;
		color: var(--text-secondary);
	}
</style>
