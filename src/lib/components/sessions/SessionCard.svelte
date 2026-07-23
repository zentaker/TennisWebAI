<script lang="ts">
	import type { Session } from '$lib/session-api/types';
	import { resolve } from '$app/paths';
	import SessionStatusBadge from './SessionStatusBadge.svelte';
	let { session }: { session: Session } = $props();
	const formatBytes = (value: number) => `${(value / 1024 / 1024).toFixed(1)} MB`;
</script>

<article>
	<div class="top">
		<h2>
			<a href={resolve('/sessions/[sessionId]', { sessionId: session.id })}>{session.title}</a>
		</h2>
		<SessionStatusBadge status={session.status} />
	</div>
	<dl>
		<div>
			<dt>Perfil</dt>
			<dd>{session.processing_profile}</dd>
		</div>
		<div>
			<dt>Superficie</dt>
			<dd>{session.surface}</dd>
		</div>
		<div>
			<dt>Fecha</dt>
			<dd>{new Date(session.created_at).toLocaleString()}</dd>
		</div>
		<div>
			<dt>Video</dt>
			<dd>
				{session.video?.display_name ?? 'Sin video'}{session.video
					? ` · ${formatBytes(session.video.size_bytes)}`
					: ''}
			</dd>
		</div>
		<div>
			<dt>Integridad</dt>
			<dd>{session.video?.integrity_status ?? 'Pendiente'}</dd>
		</div>
		<div>
			<dt>Último análisis</dt>
			<dd>{session.latest_analysis_run?.status ?? 'Sin ejecuciones'}</dd>
		</div>
	</dl>
	{#if session.bundle_fingerprint}<p class="fingerprint">
			Bundle {session.bundle_fingerprint.slice(0, 12)}…
		</p>{/if}
</article>

<style>
	article {
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: 0.7rem;
		background: var(--surface);
	}
	.top {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: start;
	}
	h2 {
		margin: 0 0 0.8rem;
		font-size: 1.1rem;
	}
	a {
		color: var(--text-primary);
	}
	dl {
		display: grid;
		gap: 0.4rem;
		margin: 0;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	dt {
		color: var(--text-secondary);
	}
	dd {
		margin: 0;
		text-align: right;
	}
	.fingerprint {
		color: var(--text-secondary);
		font-family: monospace;
	}
</style>
