<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { sessionApi } from '$lib/session-api/client';
	import { sessionApiState as state } from '$lib/session-api/sessionApiState.svelte';
	import type { SessionFilters as Filters } from '$lib/session-api/types';
	import SessionCard from './SessionCard.svelte';
	import SessionEmptyState from './SessionEmptyState.svelte';
	import SessionFilters from './SessionFilters.svelte';

	async function load() {
		state.loading = true;
		state.error = '';
		try {
			state.page = await sessionApi.listSessions(state.filters);
		} catch {
			state.error = 'No se pudo cargar la biblioteca de sesiones.';
		} finally {
			state.loading = false;
		}
	}
	function filtersChanged(filters: Filters) {
		state.filters = filters;
		state.cursorHistory = [];
		void load();
	}
	function next() {
		if (!state.page.next_cursor) return;
		if (state.filters.cursor) state.cursorHistory.push(state.filters.cursor);
		state.filters.cursor = state.page.next_cursor;
		void load();
	}
	function previous() {
		state.filters.cursor = state.cursorHistory.pop();
		void load();
	}
	onMount(() => void load());
</script>

<main>
	<header>
		<div>
			<p class="eyebrow">Session Platform</p>
			<h1>Mis sesiones</h1>
		</div>
		<a class="primary" href={resolve('/sessions/new')}>Nueva sesión</a>
	</header>
	<div class="toolbar">
		<SessionFilters filters={state.filters} onchange={filtersChanged} /><button onclick={load}
			>Actualizar</button
		>
	</div>
	{#if state.loading}<p aria-live="polite">Cargando sesiones…</p>
	{:else if state.error}<section class="error">
			<p>{state.error}</p>
			<button onclick={load}>Reintentar</button>
		</section>
	{:else if state.page.items.length === 0}<SessionEmptyState />
	{:else}<section class="grid">
			{#each state.page.items as session (session.id)}<SessionCard {session} />{/each}
		</section>{/if}
	<nav class="pagination" aria-label="Paginación">
		<button disabled={state.cursorHistory.length === 0 && !state.filters.cursor} onclick={previous}
			>Anterior</button
		><button disabled={!state.page.next_cursor} onclick={next}>Siguiente página</button>
	</nav>
</main>

<style>
	main {
		max-width: 1100px;
		margin: auto;
		padding: 2rem clamp(1rem, 4vw, 3rem);
	}
	header,
	.toolbar,
	.pagination {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}
	h1 {
		margin: 0;
	}
	.eyebrow {
		color: var(--accent);
		margin: 0;
		text-transform: uppercase;
		font-size: 0.75rem;
		letter-spacing: 0.12em;
	}
	.primary {
		padding: 0.65rem 1rem;
		color: #062019;
		background: var(--accent);
		border-radius: 0.35rem;
		text-decoration: none;
		font-weight: 800;
	}
	.toolbar {
		margin: 1.5rem 0;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 1rem;
	}
	.pagination {
		justify-content: flex-end;
		margin-top: 1.5rem;
	}
	.error {
		color: var(--error);
	}
</style>
