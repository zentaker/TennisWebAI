<script lang="ts">
	let { title, message }: { title: string; message: string } = $props();
</script>

<div class="empty" role="status">
	<strong>{title}</strong>
	<p>{message}</p>
</div>

<style>
	.empty {
		min-height: 7rem;
		display: grid;
		place-content: center;
		text-align: center;
		color: var(--text-secondary);
		padding: 1rem;
	}
	p {
		margin: 0.35rem 0 0;
	}
</style>
