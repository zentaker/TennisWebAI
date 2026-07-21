<script lang="ts">
	import EmptyState from './EmptyState.svelte';
</script>

<section>
	<h2>Event timeline</h2>
	<EmptyState title="Sin eventos" message="events.jsonl no disponible." />
</section>

<style>
	h2 {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin: 0;
		padding: 0.65rem 1rem;
		border-bottom: 1px solid var(--border);
	}
	section {
		height: 100%;
	}
</style>
