<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onDestroy } from 'svelte';
	import { sessionApi } from '$lib/session-api/client';
	import { formatByteLimit, publicSessionConfig } from '$lib/session-api/config';
	import { hashFile } from '$lib/session-api/hash/hashFile';
	import { UploadMachine, validateVideoFile } from '$lib/session-api/uploadMachine.svelte';
	import { uploadDirect } from '$lib/session-api/uploadTransport';
	import type { ProcessingProfile, Surface } from '$lib/session-api/types';

	let title = $state('');
	let processingProfile = $state<ProcessingProfile>('STANDARD');
	let surface = $state<Surface>('unknown');
	let file = $state<File | null>(null);
	let validationError = $state('');
	const maxBytes = publicSessionConfig.maxVideoBytes;
	const maxLabel = formatByteLimit(maxBytes);
	const workflow = new UploadMachine({
		hash: hashFile,
		createSession: (input) => sessionApi.createSession(input),
		initiateUpload: (sessionId, selected, sha256) =>
			sessionApi.initiateVideoUpload(sessionId, {
				display_name: selected.name,
				content_type: validateVideoFile(selected),
				size_bytes: selected.size,
				sha256
			}),
		put: uploadDirect,
		completeUpload: (sessionId, videoId, metadata) =>
			sessionApi.completeVideoUpload(sessionId, videoId, metadata),
		getSession: (sessionId) => sessionApi.getSession(sessionId)
	});

	function chooseFile(event: Event) {
		if (workflow.sessionId) return;
		file = (event.currentTarget as HTMLInputElement).files?.[0] ?? null;
		validationError = '';
		if (!file) return;
		try {
			validateVideoFile(file);
			if (file.size > maxBytes) throw new Error('VIDEO_SIZE_EXCEEDED');
		} catch (error) {
			validationError =
				error instanceof Error && error.message === 'VIDEO_SIZE_EXCEEDED'
					? `VIDEO_SIZE_EXCEEDED: el límite Web exacto es ${maxBytes.toLocaleString()} bytes (${maxLabel}).`
					: `Selecciona un MP4 o MOV válido, con contenido y máximo ${maxBytes.toLocaleString()} bytes (${maxLabel}).`;
			file = null;
		}
	}

	async function prepare() {
		if (!title.trim() || !file || !workflow.canStart) return;
		await workflow.start(
			{ title: title.trim(), processing_profile: processingProfile, surface },
			file,
			maxBytes
		);
		await navigateWhenComplete();
	}

	async function retry() {
		await workflow.retry();
		await navigateWhenComplete();
	}

	async function navigateWhenComplete() {
		if (workflow.operation !== 'COMPLETE' || !workflow.sessionId) return;
		file = null;
		await goto(resolve('/sessions/[sessionId]', { sessionId: workflow.sessionId }));
	}

	onDestroy(() => {
		workflow.destroy();
		file = null;
	});
</script>

<main>
	<a href={resolve('/sessions')}>← Mis sesiones</a>
	<p class="eyebrow">Managed upload · {workflow.operation}</p>
	<h1>Nueva sesión</h1>
	<ol>
		<li class:active={workflow.operation === 'VALIDATING'}>Datos</li>
		<li class:active={workflow.operation === 'HASHING'}>Integridad</li>
		<li class:active={['CREATING_SESSION', 'INITIATING_UPLOAD'].includes(workflow.operation)}>
			Preparación
		</li>
		<li class:active={workflow.operation === 'UPLOADING_BYTES'}>Upload</li>
		<li
			class:active={['COMPLETING_UPLOAD', 'VERIFYING_SESSION', 'COMPLETE'].includes(
				workflow.operation
			)}
		>
			Confirmación
		</li>
	</ol>
	<section>
		<label
			>Título <input
				bind:value={title}
				maxlength="200"
				required
				disabled={Boolean(workflow.sessionId)}
			/></label
		>
		<div class="row">
			<label
				>Perfil <select bind:value={processingProfile} disabled={Boolean(workflow.sessionId)}
					><option>FAST</option><option>STANDARD</option><option>TACTICAL</option></select
				></label
			>
			<label
				>Superficie <select bind:value={surface} disabled={Boolean(workflow.sessionId)}
					><option value="clay">clay</option><option value="hard">hard</option><option value="grass"
						>grass</option
					><option value="carpet">carpet</option><option value="unknown">unknown</option></select
				></label
			>
		</div>
		<label
			>Video MP4 o MOV · máximo {maxBytes.toLocaleString()} bytes ({maxLabel})
			<input
				type="file"
				accept="video/mp4,video/quicktime,.mp4,.mov"
				onchange={chooseFile}
				disabled={Boolean(workflow.sessionId)}
			/></label
		>
		{#if file}<p>{file.name} · {file.size.toLocaleString()} bytes · {file.type}</p>{/if}
		{#if workflow.operation === 'HASHING'}<div aria-live="polite">
				<strong>Calculando integridad</strong><progress
					max="100"
					value={workflow.hashProgress.percent}
				></progress><span
					>{workflow.hashProgress.percent}% · {workflow.hashProgress.processed.toLocaleString()} bytes
					· {workflow.hashProgress.bytesPerSecond.toLocaleString()} B/s</span
				>
			</div>{/if}
		{#if workflow.operation === 'UPLOADING_BYTES'}<div aria-live="polite">
				<strong>Subiendo video</strong><progress max="100" value={workflow.progress.percent}
				></progress><span
					>{workflow.progress.loaded.toLocaleString()} / {workflow.progress.total.toLocaleString()} bytes
					· {workflow.progress.percent}%</span
				>
			</div>{/if}
		{#if workflow.uiError}<div class="error" role="alert">
				<p>{workflow.uiError.message}</p>
				<details>
					<summary>Detalles técnicos</summary>
					<p>Código: {workflow.uiError.code}</p>
					{#if workflow.uiError.requestId}<p>Request ID: {workflow.uiError.requestId}</p>{/if}
				</details>
				{#if workflow.uiError.retryOperation}<button onclick={retry}
						>Reintentar {workflow.uiError.retryOperation}</button
					>{/if}
			</div>{/if}
		{#if workflow.operation === 'RECOVERY_UNAVAILABLE'}<p class="error">
				<strong>UPLOAD_RECOVERY_NOT_AVAILABLE_IN_SESSION_API_V1</strong><br />La sesión conserva su
				registro, pero Session API V1 todavía no permite renovar o cancelar este upload. Esta
				recuperación se añadirá en un stage posterior.
			</p>{/if}
		{#if validationError}<p class="error" role="alert">{validationError}</p>{/if}
		<button disabled={!title.trim() || !file || !workflow.canStart} onclick={prepare}
			>Preparar y subir</button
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
	details {
		color: var(--text-secondary);
	}
</style>
