<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onDestroy } from 'svelte';
	import { sessionApi } from '$lib/session-api/client';
	import { hashFile } from '$lib/session-api/hash/hashFile';
	import type { HashProgress } from '$lib/session-api/hash/hashCore';
	import { UploadMachine, validateVideoFile } from '$lib/session-api/uploadMachine.svelte';
	import type { ProcessingProfile, Surface } from '$lib/session-api/types';

	let title = $state('');
	let processingProfile = $state<ProcessingProfile>('STANDARD');
	let surface = $state<Surface>('unknown');
	let file = $state<File | null>(null);
	let step = $state(1);
	let hashProgress = $state<HashProgress>({
		processed: 0,
		total: 0,
		percent: 0,
		bytesPerSecond: 0
	});
	let sha256 = $state('');
	let createdSessionId = $state('');
	let error = $state('');
	let activeHash: { terminate: () => void } | null = null;
	const upload = new UploadMachine();
	const maximumBytes = 10 * 1024 * 1024 * 1024;

	function chooseFile(event: Event) {
		file = (event.currentTarget as HTMLInputElement).files?.[0] ?? null;
		sha256 = '';
		error = '';
		if (!file) return;
		try {
			validateVideoFile(file);
			if (file.size > maximumBytes) throw new Error('FILE_TOO_LARGE');
			step = 2;
		} catch {
			file = null;
			error = 'Selecciona un MP4 o MOV válido, con contenido y máximo 10 GB.';
		}
	}

	async function prepare() {
		if (!title.trim() || !file) {
			error = 'Completa el título y selecciona un video válido.';
			return;
		}
		error = '';
		step = 3;
		upload.phase = 'hashing';
		try {
			const hashing = hashFile(file, (progress) => (hashProgress = progress));
			activeHash = hashing;
			sha256 = await hashing.promise;
			activeHash = null;
			if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error('INVALID_SHA');
			await createAndUpload();
		} catch {
			error = 'No se pudo preparar el video.';
			upload.phase = 'failed';
		}
	}

	async function createAndUpload() {
		if (!file || !sha256) return;
		const contentType = validateVideoFile(file);
		upload.phase = 'creating';
		const session = await sessionApi.createSession({
			title: title.trim(),
			processing_profile: processingProfile,
			surface
		});
		createdSessionId = session.id;
		const presigned = await sessionApi.initiateVideoUpload(session.id, {
			display_name: file.name,
			content_type: contentType,
			size_bytes: file.size,
			sha256
		});
		upload.setPresigned(presigned);
		step = 4;
		if (!(await upload.upload(file))) return;
		upload.phase = 'confirming';
		step = 5;
		await sessionApi.completeVideoUpload(session.id, presigned.video_id, {
			size_bytes: file.size,
			content_type: contentType,
			sha256
		});
		await sessionApi.getSession(session.id);
		upload.complete();
		file = null;
		sha256 = '';
		await goto(resolve('/sessions/[sessionId]', { sessionId: session.id }));
	}

	async function retryUpload() {
		if (!file || !createdSessionId || !(await upload.upload(file))) return;
		const videoId = upload.videoId;
		if (!videoId) return;
		const contentType = validateVideoFile(file);
		upload.phase = 'confirming';
		await sessionApi.completeVideoUpload(createdSessionId, videoId, {
			size_bytes: file.size,
			content_type: contentType,
			sha256
		});
		upload.complete();
		file = null;
		sha256 = '';
		await goto(resolve('/sessions/[sessionId]', { sessionId: createdSessionId }));
	}

	onDestroy(() => {
		activeHash?.terminate();
		upload.destroy();
		file = null;
	});
</script>

<main>
	<a href={resolve('/sessions')}>← Mis sesiones</a>
	<p class="eyebrow">Paso {step} de 5</p>
	<h1>Nueva sesión</h1>
	<ol>
		<li class:active={step === 1}>Datos</li>
		<li class:active={step === 2}>Video</li>
		<li class:active={step === 3}>Preparación</li>
		<li class:active={step === 4}>Upload</li>
		<li class:active={step === 5}>Confirmación</li>
	</ol>
	<section>
		<label>Título <input bind:value={title} maxlength="200" required /></label>
		<div class="row">
			<label
				>Perfil <select bind:value={processingProfile}
					><option>FAST</option><option>STANDARD</option><option>TACTICAL</option></select
				></label
			><label
				>Superficie <select bind:value={surface}
					><option value="clay">clay</option><option value="hard">hard</option><option value="grass"
						>grass</option
					><option value="carpet">carpet</option><option value="unknown">unknown</option></select
				></label
			>
		</div>
		<label
			>Video MP4 o MOV <input
				type="file"
				accept="video/mp4,video/quicktime,.mp4,.mov"
				onchange={chooseFile}
			/></label
		>
		{#if file}<p>{file.name} · {file.size.toLocaleString()} bytes · {file.type}</p>{/if}
		{#if upload.phase === 'hashing'}<div aria-live="polite">
				<strong>Calculando integridad</strong><progress max="100" value={hashProgress.percent}
				></progress><span
					>{hashProgress.percent}% · {hashProgress.processed.toLocaleString()} bytes · {hashProgress.bytesPerSecond.toLocaleString()}
					B/s</span
				>
			</div>{/if}
		{#if upload.phase === 'uploading'}<div aria-live="polite">
				<strong>Subiendo video</strong><progress max="100" value={upload.progress.percent}
				></progress><span
					>{upload.progress.loaded.toLocaleString()} / {upload.progress.total.toLocaleString()} bytes
					· {upload.progress.percent}%</span
				>
			</div>{/if}
		{#if upload.phase === 'failed'}<div class="error">
				<p>{upload.error || error}</p>
				<button onclick={retryUpload}>Reintentar upload</button>
			</div>{/if}
		{#if upload.phase === 'recovery-unavailable'}<div class="error">
				<strong>UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1</strong>
				<p>
					La sesión conserva su registro, pero Session API V1 todavía no permite renovar o cancelar
					este upload. Esta recuperación se añadirá en un stage posterior.
				</p>
			</div>{/if}
		{#if error}<p class="error">{error}</p>{/if}
		<button
			disabled={!title.trim() ||
				!file ||
				['hashing', 'creating', 'uploading', 'confirming'].includes(upload.phase)}
			onclick={prepare}>Preparar y subir</button
		>
	</section>
</main>

<style>
	main {
		max-width: 760px;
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
	ol {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 0.4rem;
		padding: 0;
		list-style: none;
		color: var(--text-secondary);
		font-size: 0.8rem;
	}
	li {
		padding: 0.4rem;
		border-bottom: 2px solid var(--border);
	}
	.active {
		color: var(--accent);
		border-color: var(--accent);
	}
	section {
		display: grid;
		gap: 1rem;
		padding: 1.2rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 0.7rem;
	}
	label {
		display: grid;
		gap: 0.4rem;
		color: var(--text-secondary);
	}
	input,
	select {
		padding: 0.65rem;
		border: 1px solid var(--border);
		border-radius: 0.35rem;
		background: var(--surface-strong);
		color: var(--text-primary);
	}
	.row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}
	progress {
		width: 100%;
		accent-color: var(--accent);
	}
	.error {
		color: var(--error);
	}
</style>
