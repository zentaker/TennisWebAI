<script lang="ts">
	import type { BallTrackPointV1, CourtMapV1, EventTrackAlignment, EventV1 } from '$lib/bundle';
	import EmptyState from './EmptyState.svelte';
	let {
		court,
		track = [],
		events = [],
		alignment,
		selected
	}: {
		court?: CourtMapV1;
		track?: BallTrackPointV1[];
		events?: EventV1[];
		alignment?: EventTrackAlignment;
		selected?: string;
	} = $props();
	function makeSegments(points: BallTrackPointV1[]) {
		const result: { points: string; interpolated: boolean }[] = [];
		let current: { points: string[]; interpolated: boolean } | undefined;
		for (const point of points) {
			if (point.pixel_x === null || point.pixel_y === null) {
				if (current?.points.length)
					result.push({ points: current.points.join(' '), interpolated: current.interpolated });
				current = undefined;
				continue;
			}
			const interpolated = point.source === 'interpolated';
			if (!current || current.interpolated !== interpolated) {
				if (current?.points.length)
					result.push({ points: current.points.join(' '), interpolated: current.interpolated });
				current = { points: [], interpolated };
			}
			current.points.push(`${point.pixel_x},${point.pixel_y}`);
		}
		if (current?.points.length)
			result.push({ points: current.points.join(' '), interpolated: current.interpolated });
		return result;
	}
	const segments = $derived(makeSegments(track));
	const aligned = $derived(alignment?.events ?? []);
	const polygon = $derived(court?.court_polygon.map((p) => p.join(',')).join(' ') ?? '');
	const event = (id: string) => events.find((item) => item.event_id === id);
</script>

<section>
	<h2>Court map</h2>
	{#if court}<svg
			data-testid="diagnostic-court-map"
			viewBox="0 0 2746 1536"
			role="img"
			aria-label="Diagnostic court map"
			><polygon points={polygon} class="court" />{#each segments as segment, index (index)}<polyline
					data-testid="track-segment"
					class:interpolated={segment.interpolated}
					points={segment.points}
				/>{/each}{#each aligned as marker (marker.event_id)}{#if marker.track_pixel_x !== null && marker.track_pixel_y !== null}<g
						class:selected={selected === marker.event_id}
						class:interpolated={marker.alignment_quality === 'interpolated_exact'}
						><circle cx={marker.track_pixel_x} cy={marker.track_pixel_y} r="24" /><text
							x={marker.track_pixel_x + 30}
							y={marker.track_pixel_y - 24}>{event(marker.event_id)?.event_type}</text
						></g
					>{/if}{/each}</svg
		>
		<div class="legend">
			<span>— detected/smoothed</span><span>┄ interpolated</span><span
				>Calibration: {court.calibration_status}</span
			><span>{court.coordinate_system}</span>
		</div>
		<p>Mapa diagnóstico en píxeles canónicos; no es line calling competitivo.</p>{:else}<EmptyState
			title="Sin datos de cancha"
			message="court_map.json no disponible."
		/>{/if}
</section>

<style>
	section {
		height: 100%;
		overflow: auto;
	}
	h2 {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0;
		padding: 0.5rem 1rem;
		border-bottom: 1px solid var(--border);
	}
	svg {
		display: block;
		width: 100%;
		height: 11rem;
		background: #071218;
	}
	.court {
		fill: #173b39;
		stroke: #9fb2bb;
		stroke-width: 10;
	}
	polyline {
		fill: none;
		stroke: var(--accent);
		stroke-width: 9;
		stroke-linecap: round;
	}
	.interpolated {
		stroke: var(--warning);
		stroke-dasharray: 18 16;
	}
	circle {
		fill: var(--error);
		stroke: #fff;
		stroke-width: 5;
	}
	g.interpolated circle {
		fill: var(--warning);
		stroke-dasharray: 7 6;
	}
	g.selected circle {
		r: 38;
		fill: var(--focus-ring);
	}
	text {
		fill: #fff;
		font-size: 45px;
	}
	.legend {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
		padding: 0.3rem 0.6rem;
		font-size: 0.6rem;
		color: var(--text-secondary);
	}
	p {
		font-size: 0.62rem;
		color: var(--warning);
		margin: 0.2rem 0.6rem;
	}
</style>
