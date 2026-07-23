<script lang="ts">
	import type { MediaResponse, Session } from '$lib/session-api/types';
	let {
		session,
		media,
		error = '',
		onexpired
	}: {
		session: Session;
		media: MediaResponse | null;
		error?: string;
		onexpired: () => void;
	} = $props();
</script>

<section>
	<h2>Video almacenado</h2>
	{#if session.video}<p>
			{session.video.display_name} · {session.video.size_bytes.toLocaleString()} bytes
		</p>
		<p>Integridad: <strong>{session.video.integrity_status}</strong></p>
		{#if session.video.sha256}<p>
				SHA-256: <code>{session.video.sha256.slice(0, 12)}…{session.video.sha256.slice(-8)}</code>
			</p>{/if}{#if error}<p class="error">{error}</p>{/if}{#if media}<video
				controls
				src={media.download_url}
				onerror={onexpired}><track kind="captions" /></video
			>{:else}<p>Solicitando URL temporal…</p>{/if}{:else}<p>
			Esta sesión todavía no tiene video.
		</p>{/if}
</section>

<style>
	section {
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 0.7rem;
	}
	h2 {
		margin-top: 0;
	}
	video {
		width: 100%;
		max-height: 420px;
		background: #000;
	}
	code {
		color: var(--accent);
	}
	.error {
		color: var(--error);
	}
</style>
