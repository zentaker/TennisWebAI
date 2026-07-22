<script lang="ts">
	import type { BallTrackPointV1, MetricsV1 } from '$lib/bundle';
	let { metrics, track }: { metrics: MetricsV1; track: BallTrackPointV1[] } = $props();
	const visible = $derived(track.filter((p) => p.visible).length);
	const interpolated = $derived(track.filter((p) => p.source === 'interpolated').length);
	const missing = $derived(track.filter((p) => !p.visible && p.source !== 'interpolated').length);
</script>

<div class="metrics">
	<h3>Real metrics · metrics.json</h3>
	<dl>
		<dt>Duración</dt>
		<dd>{metrics.duration_seconds.toFixed(3)} s</dd>
		<dt>Observaciones</dt>
		<dd>{metrics.ball_observations}</dd>
		<dt>Contactos</dt>
		<dd>{metrics.contacts}</dd>
		<dt>Botes</dt>
		<dd>{metrics.bounces}</dd>
		<dt>Contactos near</dt>
		<dd>{metrics.near_player_contacts}</dd>
		<dt>Contactos far</dt>
		<dd>{metrics.far_player_contacts}</dd>
		<dt>Contactos unknown</dt>
		<dd>{metrics.unknown_player_contacts}</dd>
		<dt>Data quality</dt>
		<dd>{metrics.data_quality}</dd>
	</dl>
	<h3>Conteos derivados</h3>
	<dl>
		<dt>Visible observations</dt>
		<dd>{visible}</dd>
		<dt>Interpolated observations</dt>
		<dd>{interpolated}</dd>
		<dt>Non-visible observations</dt>
		<dd>{missing}</dd>
	</dl>
	<p>{metrics.limitations.join(' · ')}</p>
</div>

<style>
	.metrics {
		padding: 1rem;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.7rem 2rem;
	}
	.metrics h3,
	.metrics p {
		grid-column: 1/-1;
	}
	h3 {
		margin: 0;
		font-size: 0.72rem;
		text-transform: uppercase;
		color: var(--text-secondary);
	}
	dl {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.35rem;
		margin: 0;
		font-size: 0.78rem;
	}
	dd {
		margin: 0;
		font-weight: 700;
	}
	dt,
	p {
		color: var(--text-secondary);
	}
	p {
		font-size: 0.7rem;
		margin: 0;
	}
</style>
