<script lang="ts">
	import type { AnalysisRun } from '$lib/session-api/types';
	let { runs, error = '' }: { runs: AnalysisRun[]; error?: string } = $props();
</script>

<section>
	<h2>Analysis runs</h2>
	{#if error}<p class="error">{error}</p>{:else if runs.length === 0}<p>
			No existen ejecuciones de análisis.
		</p>{:else}<ul>
			{#each runs as run (run.id)}<li>
					<strong>{run.status}</strong> · {run.processing_profile} · {new Date(
						run.created_at
					).toLocaleString()}{#if run.bundle_fingerprint}<br /><code>{run.bundle_fingerprint}</code
						>{/if}
				</li>{/each}
		</ul>{/if}
</section>

<style>
	section {
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 0.7rem;
	}
	h2 {
		margin-top: 0;
	}
	code {
		font-size: 0.8rem;
		color: var(--accent);
	}
	.error {
		color: var(--error);
	}
</style>
