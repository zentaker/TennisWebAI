<script lang="ts">
	import type { Session } from '$lib/session-api/types';
	import SessionStatusBadge from './SessionStatusBadge.svelte';
	let { session }: { session: Session } = $props();
</script>

<section>
	<header>
		<h2>Sesión</h2>
		<SessionStatusBadge status={session.status} />
	</header>
	<dl>
		<div>
			<dt>ID</dt>
			<dd>{session.id}</dd>
		</div>
		<div>
			<dt>Perfil</dt>
			<dd>{session.processing_profile}</dd>
		</div>
		<div>
			<dt>Superficie</dt>
			<dd>{session.surface}</dd>
		</div>
		<div>
			<dt>Creada</dt>
			<dd>{new Date(session.created_at).toLocaleString()}</dd>
		</div>
		<div>
			<dt>Actualizada</dt>
			<dd>{new Date(session.updated_at).toLocaleString()}</dd>
		</div>
	</dl>
</section>

<style>
	section {
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 0.7rem;
	}
	header,
	dl div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	h2 {
		margin-top: 0;
	}
	dl {
		display: grid;
		gap: 0.5rem;
	}
	dd {
		margin: 0;
		text-align: right;
	}
	dt {
		color: var(--text-secondary);
	}
</style>
