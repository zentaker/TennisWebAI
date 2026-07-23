<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	onMount(() => void goto(resolve('/sessions'), { replaceState: true }));
</script>

<svelte:head><title>TennisWebAI</title></svelte:head>
<p class="redirect">Abriendo <a href={resolve('/sessions')}>Mis sesiones</a>…</p>

<style>
	.redirect {
		padding: 2rem;
	}
</style>
