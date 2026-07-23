<script lang="ts">
	import type { Artifact } from '$lib/session-api/types';
	let { artifacts, error = '' }: { artifacts: Artifact[]; error?: string } = $props();
	let expanded = $state(false);
</script>

<section>
	<h2>Artifacts</h2>
	{#if error}<p class="error">{error}</p>{:else if artifacts.length === 0}<p>
			No existen artifacts de análisis.
		</p>{:else}<ul>
			{#each artifacts as artifact (artifact.id)}<li>
					<strong>{artifact.kind}</strong> · {artifact.media_type} · {artifact.size_bytes.toLocaleString()}
					bytes
				</li>{/each}
		</ul>
		<button class="technical" onclick={() => (expanded = !expanded)}
			>Panel técnico {expanded ? '−' : '+'}</button
		>{#if expanded}<ul>
				{#each artifacts as artifact (artifact.id)}<li>
						<code>{artifact.object_key}</code>
					</li>{/each}
			</ul>{/if}{/if}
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
	.technical {
		background: transparent;
		color: var(--text-secondary);
		padding: 0;
	}
	code {
		font-size: 0.75rem;
	}
	.error {
		color: var(--error);
	}
</style>
