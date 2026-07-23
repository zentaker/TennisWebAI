<script lang="ts">
	import { onMount } from 'svelte';
	import { sessionApi } from '$lib/session-api/client';
	import { sessionApiState } from '$lib/session-api/sessionApiState.svelte';

	async function checkHealth() {
		sessionApiState.health = 'checking';
		try {
			await sessionApi.health();
			sessionApiState.health = 'online';
			sessionApiState.healthMessage = 'Session Platform conectada';
		} catch {
			sessionApiState.health = sessionApi.baseUrl ? 'offline' : 'error';
			sessionApiState.healthMessage = `Session Platform no disponible en ${sessionApi.baseUrl || 'endpoint no configurado'}`;
		}
	}

	onMount(() => void checkHealth());
</script>

<aside class:online={sessionApiState.health === 'online'} data-testid="platform-status">
	<div>
		<strong>{sessionApiState.healthMessage || 'Comprobando Session Platform…'}</strong>
		<small>Endpoint activo: {sessionApi.baseUrl || 'no configurado'}</small>
	</div>
	{#if sessionApiState.health !== 'online'}
		<button onclick={checkHealth}>Reintentar conexión</button>
	{/if}
</aside>

<style>
	aside {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: center;
		padding: 0.65rem clamp(1rem, 4vw, 3rem);
		color: var(--warning);
		background: #2a2112;
		border-bottom: 1px solid #6c572b;
	}
	aside.online {
		color: var(--success);
		background: #10251e;
		border-color: #285b48;
	}
	div {
		display: grid;
		gap: 0.15rem;
	}
	small {
		color: var(--text-secondary);
	}
</style>
