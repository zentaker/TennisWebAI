<script lang="ts">
	import type { RalliesV1 } from '$lib/bundle';
	import EmptyState from './EmptyState.svelte';
	let { rallies }: { rallies?: RalliesV1 } = $props();
</script>

<aside>
	<h2>Rally list <span>{rallies?.rallies.length ?? 0}</span></h2>
	<EmptyState title="0 rallies" message="Esta sesión todavía no contiene rallies analizados." />
	<p>Los datos de rally estarán disponibles después de procesar una sesión.</p>
</aside>

<style>
	aside {
		height: 100%;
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
	p {
		font-size: 0.75rem;
		color: var(--text-secondary);
		padding: 0 1rem;
		text-align: center;
	}
</style>
