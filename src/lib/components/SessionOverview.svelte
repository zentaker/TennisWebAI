<script lang="ts">
	import type {
		AnalysisBundleManifestV1,
		RalliesV1,
		SessionV1,
		SingleRallyAnalysis,
		SingleRallyEvidence
	} from '$lib/bundle';
	let {
		manifest,
		session,
		rallies,
		analysis,
		evidence
	}: {
		manifest: AnalysisBundleManifestV1;
		session: SessionV1;
		rallies: RalliesV1;
		analysis?: SingleRallyAnalysis;
		evidence?: SingleRallyEvidence;
	} = $props();
</script>

<div class="grid">
	<dl>
		<dt>Packaging</dt>
		<dd data-testid="packaging-status">{manifest.status}</dd>
		<dt>Session analysis</dt>
		<dd data-testid="session-status">{session.status}</dd>
		<dt>Rallies analysis</dt>
		<dd>{rallies.status}</dd>
		<dt>Rallies</dt>
		<dd data-testid="rallies-count">{rallies.rallies.length}</dd>
		<dt>Session ID</dt>
		<dd>{session.session_id}</dd>
		<dt>Rally ID</dt>
		<dd>{analysis?.rally.rally_id ?? '—'}</dd>
		<dt>Source</dt>
		<dd>{manifest.source_video.display_name} · {manifest.source_video.storage}</dd>
		<dt>Profile / surface</dt>
		<dd>{manifest.processing_profile} / {manifest.surface}</dd>
		<dt>Duration</dt>
		<dd>{analysis?.metrics.duration_seconds.toFixed(3) ?? '—'} s</dd>
		<dt>Events / observations</dt>
		<dd>{analysis?.events.length ?? 0} / {analysis?.ballTrack.length ?? 0}</dd>
	</dl>
	<div>
		<h3>Capabilities</h3>
		<p>{manifest.capabilities.join(' · ')}</p>
		<h3>Limitations</h3>
		<p>{manifest.limitations.join(' · ')}</p>
	</div>
	<div>
		<h3>Bundle fingerprint</h3>
		<code>{manifest.bundle_fingerprint}</code>
		<p>Core tag: {evidence?.fixtureSource?.source_tag ?? 'contract fixture'}</p>
		<p class="notice">
			{analysis
				? 'Packaging complete · Analysis partial'
				: 'No se ejecutó análisis para esta sesión.'}
		</p>
	</div>
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr 1.5fr;
		gap: 1rem;
		padding: 1rem;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.4rem;
		margin: 0;
		font-size: 0.8rem;
	}
	dt {
		color: var(--text-secondary);
	}
	dd {
		margin: 0;
		font-weight: 700;
	}
	h3 {
		font-size: 0.72rem;
		text-transform: uppercase;
		color: var(--text-secondary);
		margin: 0 0 0.25rem;
	}
	p {
		font-size: 0.78rem;
		margin: 0.15rem 0 0.7rem;
	}
	code {
		font-size: 0.67rem;
		overflow-wrap: anywhere;
		color: var(--accent);
	}
	.notice {
		color: var(--warning);
		margin-top: 0.7rem;
	}
	@media (max-width: 900px) {
		.grid {
			grid-template-columns: 1fr;
		}
	}
</style>
