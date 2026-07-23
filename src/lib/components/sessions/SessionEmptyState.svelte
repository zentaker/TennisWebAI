<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<section>
	<h2>Todavía no hay sesiones</h2>
	<p>Crea una sesión para guardar un video mediante la Session Platform.</p>
	<a href={resolve('/sessions/new')}>Nueva sesión</a>
</section>

<style>
	section {
		padding: 3rem 1rem;
		text-align: center;
		border: 1px dashed var(--border);
		border-radius: 0.7rem;
	}
	a {
		display: inline-block;
		padding: 0.6rem 0.9rem;
		background: var(--accent);
		color: #062019;
		border-radius: 0.35rem;
		font-weight: 800;
		text-decoration: none;
	}
</style>
