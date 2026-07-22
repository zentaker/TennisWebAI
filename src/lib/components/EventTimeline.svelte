<script lang="ts">
	import type { EventTrackAlignment, EventV1, RallyRecordV1 } from '$lib/bundle';
	import EmptyState from './EmptyState.svelte';
	let {
		rally,
		events = [],
		alignment,
		selected,
		onselect
	}: {
		rally?: RallyRecordV1;
		events?: EventV1[];
		alignment?: EventTrackAlignment;
		selected?: string;
		onselect: (id: string) => void;
	} = $props();
	const quality = (id: string) =>
		alignment?.events.find((item) => item.event_id === id)?.alignment_quality ?? 'missing_exact';
</script>

<section>
	<h2>Event timeline</h2>
	{#if rally && events.length}<p class="notice">
			Timeline de datos — sincronización de video pendiente de Stage 1.
		</p>
		<div class="rail" aria-label="Timeline with {events.length} events">
			<span class="edge start">0.000 s</span>{#each events as event (event.event_id)}<button
					data-testid="timeline-event"
					class:selected={selected === event.event_id}
					class:interpolated={quality(event.event_id) === 'interpolated_exact'}
					style:left={`${((event.timestamp_seconds - rally.start_time_seconds) / rally.duration_seconds) * 100}%`}
					onclick={() => onselect(event.event_id)}
					title={`${event.event_type} · ${event.timestamp_seconds}s · frame ${event.frame_id}`}
					><b>{event.event_type}</b><small
						>{event.timestamp_seconds.toFixed(3)}s · f{event.frame_id}<br />{event.player} · {quality(
							event.event_id
						)}</small
					></button
				>{/each}<span class="edge end">{rally.end_time_seconds.toFixed(3)} s</span>
		</div>{:else}<EmptyState title="Sin eventos" message="events.jsonl no disponible." />{/if}
</section>

<style>
	section {
		height: 100%;
		overflow: hidden;
	}
	h2 {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0;
		padding: 0.45rem 1rem;
		border-bottom: 1px solid var(--border);
	}
	.notice {
		font-size: 0.68rem;
		color: var(--warning);
		margin: 0.35rem 1rem;
	}
	.rail {
		height: 4.4rem;
		margin: 0 3rem;
		position: relative;
		border-top: 2px solid var(--border);
		top: 1rem;
	}
	.rail button {
		position: absolute;
		transform: translateX(-50%);
		top: -0.55rem;
		width: 0.85rem;
		height: 0.85rem;
		padding: 0;
		border-radius: 50%;
		background: var(--accent);
		font-size: 0;
	}
	.rail button.interpolated {
		background: var(--warning);
		border: 2px dashed var(--text-primary);
	}
	.rail button.selected {
		outline: 3px solid var(--focus-ring);
	}
	.rail button b,
	.rail button small {
		display: none;
	}
	.rail button:hover {
		z-index: 2;
		width: 8rem;
		height: auto;
		border-radius: 0.3rem;
		font-size: 0.62rem;
		padding: 0.35rem;
	}
	.rail button:hover b,
	.rail button:hover small {
		display: block;
	}
	.edge {
		position: absolute;
		top: 1rem;
		font-size: 0.62rem;
		color: var(--text-secondary);
	}
	.start {
		left: 0;
	}
	.end {
		right: 0;
	}
</style>
