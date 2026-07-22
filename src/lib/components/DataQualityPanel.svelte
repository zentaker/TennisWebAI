<script lang="ts">
	import type {
		AnalysisBundleManifestV1,
		SessionV1,
		SingleRallyAnalysis,
		SingleRallyEvidence
	} from '$lib/bundle';
	let {
		manifest,
		session,
		analysis,
		evidence
	}: {
		manifest: AnalysisBundleManifestV1;
		session: SessionV1;
		analysis?: SingleRallyAnalysis;
		evidence?: SingleRallyEvidence;
	} = $props();
	const report = $derived(evidence?.alignmentReport);
	const align = $derived(evidence?.eventTrackAlignment);
</script>

<div class="quality">
	<h3>Data quality · Bundle VALID</h3>
	<dl>
		<dt>Fingerprint</dt>
		<dd><code>{manifest.bundle_fingerprint}</code></dd>
		<dt>Session / rally</dt>
		<dd>{session.status} / {analysis?.rally.status ?? 'not_analyzed'}</dd>
		<dt>Calibration</dt>
		<dd>{analysis?.courtMap.calibration_status ?? 'unavailable'} · 2D only</dd>
		<dt>Surface</dt>
		<dd>{session.surface}</dd>
		<dt>Alignment checks</dt>
		<dd>
			{report?.checks_passed ?? 0} passed · {report?.checks_partial ?? 0} partial · {report?.checks_failed ??
				0} failed
		</dd>
		<dt>Event positions</dt>
		<dd>
			{report?.event_track_summary.detected_exact ?? 0} detected/smoothed · {report
				?.event_track_summary.interpolated_exact ?? 0} interpolated · {report?.event_track_summary
				.missing_exact ?? 0} missing
		</dd>
		<dt>Maximum timestamp delta</dt>
		<dd>{align?.maximum_timestamp_delta_seconds ?? '—'}</dd>
		<dt>Source video</dt>
		<dd>{manifest.source_video.storage}</dd>
		<dt>Inference executed</dt>
		<dd>no</dd>
		<dt>Provenance</dt>
		<dd>{evidence?.referenceSource?.provenance ?? manifest.files.rallies.producer}</dd>
	</dl>
	<p>{manifest.limitations.join(' · ')}</p>
</div>

<style>
	.quality {
		padding: 1rem;
	}
	h3 {
		margin: 0 0 0.7rem;
	}
	dl {
		display: grid;
		grid-template-columns: minmax(10rem, 1fr) 2fr;
		gap: 0.4rem;
		font-size: 0.78rem;
	}
	dt {
		color: var(--text-secondary);
	}
	dd {
		margin: 0;
	}
	code {
		overflow-wrap: anywhere;
		color: var(--accent);
	}
	p {
		font-size: 0.7rem;
		color: var(--text-secondary);
	}
</style>
