<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => void goto('/sessions', { replaceState: true }));
</script>

<svelte:head><title>TennisWebAI</title></svelte:head>
<p class="redirect">Abriendo <a href="/sessions">Mis sesiones</a>…</p>

<style>
	.redirect {
		padding: 2rem;
	}
</style>
