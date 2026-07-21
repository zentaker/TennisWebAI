<script lang="ts">
	import EmptyState from './EmptyState.svelte';
</script>

<section>
	<h2>Court map</h2>
	<EmptyState title="Sin datos de cancha" message="court_map.json no disponible." />
</section>

<style>
	h2 {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border);
	}
</style>
