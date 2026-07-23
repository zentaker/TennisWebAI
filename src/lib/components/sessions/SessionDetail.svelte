<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { sessionApi } from '$lib/session-api/client';
	import { SessionMediaState } from '$lib/session-api/media';
	import {
		MEDIA_SESSION_STATUSES,
		type AnalysisRun,
		type Artifact,
		type MediaResponse,
		type Session
	} from '$lib/session-api/types';
	import SessionMetadataPanel from './SessionMetadataPanel.svelte';
	import StoredVideoPanel from './StoredVideoPanel.svelte';
	import AnalysisRunsPanel from './AnalysisRunsPanel.svelte';
	import ArtifactsPanel from './ArtifactsPanel.svelte';
	let { sessionId }: { sessionId: string } = $props();
	let session = $state<Session | null>(null),
		runs = $state<AnalysisRun[]>([]),
		artifacts = $state<Artifact[]>([]),
		media = $state<MediaResponse | null>(null),
		loading = $state(true),
		error = $state(''),
		mediaError = $state(''),
		runsError = $state(''),
		artifactsError = $state('');
	const mediaState = new SessionMediaState();

	async function load() {
		loading = true;
		error = '';
		try {
			session = await sessionApi.getSession(sessionId);
			await Promise.all([loadMedia(), loadRuns(), loadArtifacts()]);
		} catch {
			error = 'No se pudo abrir la sesión.';
		} finally {
			loading = false;
		}
	}
	async function loadMedia() {
		if (!session || !session.video || !MEDIA_SESSION_STATUSES.has(session.status)) return;
		mediaError = '';
		await mediaState.load(() => sessionApi.getSessionMedia(sessionId));
		media = mediaState.media;
		if (!media) mediaError = 'No se pudo solicitar el video almacenado.';
	}
	async function loadRuns() {
		runsError = '';
		try {
			runs = await sessionApi.listAnalysisRuns(sessionId);
		} catch {
			runsError = 'No se pudieron cargar las ejecuciones de análisis.';
		}
	}
	async function loadArtifacts() {
		artifactsError = '';
		try {
			artifacts = await sessionApi.listArtifacts(sessionId);
		} catch {
			artifactsError = 'No se pudieron cargar los artifacts.';
		}
	}
	async function refreshMedia() {
		await mediaState.refreshOnce(() => sessionApi.getSessionMedia(sessionId));
		if (mediaState.media) media = mediaState.media;
	}
	onMount(() => {
		void load();
		return () => mediaState.clear();
	});
</script>

<main>
	<a href={resolve('/sessions')}>← Mis sesiones</a>
	{#if loading}<p>Cargando sesión…</p>
	{:else if error}<p class="error">{error}</p>
		<button onclick={load}>Reintentar</button>
	{:else if session}<header>
			<p class="eyebrow">Sesión persistida</p>
			<h1>{session.title}</h1>
		</header>
		<div class="grid">
			<SessionMetadataPanel {session} /><StoredVideoPanel
				{session}
				{media}
				error={mediaError}
				onexpired={refreshMedia}
			/><AnalysisRunsPanel {runs} error={runsError} /><ArtifactsPanel
				{artifacts}
				error={artifactsError}
			/>
		</div>
		{#if session.status === 'UPLOADED'}<p class="notice">
				Video almacenado. El procesamiento automático estará disponible cuando se conecte el worker.
			</p>{/if}
		{#if session.status === 'UPLOADING'}<section class="recovery">
				<strong>UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1</strong>
				<p>
					La sesión conserva su registro, pero Session API V1 todavía no permite renovar o cancelar
					este upload. Esta recuperación se añadirá en un stage posterior.
				</p>
			</section>{/if}
	{/if}
</main>

<style>
	main {
		max-width: 1100px;
		margin: auto;
		padding: 2rem clamp(1rem, 4vw, 3rem);
	}
	a {
		color: var(--accent);
	}
	.eyebrow {
		color: var(--accent);
		margin: 1.5rem 0 0;
	}
	h1 {
		margin-top: 0.25rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 1rem;
	}
	.notice {
		padding: 1rem;
		border: 1px solid var(--warning);
		color: var(--warning);
		border-radius: 0.7rem;
	}
	.recovery {
		margin-top: 1rem;
		padding: 1rem;
		border: 1px solid var(--error);
		color: var(--error);
		border-radius: 0.7rem;
	}
	.error {
		color: var(--error);
	}
</style>
