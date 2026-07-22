<script lang="ts">
	let {
		loading,
		onreal,
		onempty,
		onfiles
	}: {
		loading: boolean;
		onreal: () => void;
		onempty: () => void;
		onfiles: (files: File[], source: 'local-directory' | 'drag-and-drop') => void;
	} = $props();
	function chosen(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		if (input.files?.length) onfiles([...input.files], 'local-directory');
		input.value = '';
	}
	function dropped(event: DragEvent) {
		event.preventDefault();
		if (event.dataTransfer?.files.length) onfiles([...event.dataTransfer.files], 'drag-and-drop');
	}
</script>

<section
	class="loader"
	aria-label="Bundle loader"
	ondragover={(e) => e.preventDefault()}
	ondrop={dropped}
>
	<button onclick={onreal} disabled={loading}
		>{loading ? 'Validando…' : 'Cargar rally real aprobado'}</button
	>
	<button class="secondary" onclick={onempty} disabled={loading}
		>Cargar fixture contractual vacía</button
	>
	<small>Core tag: tennisai-stage1b-real-single-rally-v1.0.0</small>
	<label
		>Seleccionar bundle local <input
			aria-label="Select local bundle directory"
			type="file"
			webkitdirectory
			multiple
			onchange={chosen}
		/></label
	>
	<label
		>Seleccionar archivos <input
			aria-label="Select bundle files"
			type="file"
			multiple
			onchange={chosen}
		/></label
	>
	<span>o arrastra manifest.json, session.json y rallies.json aquí</span>
</section>

<style>
	.loader {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
		padding: 0.65rem 1rem;
		border-bottom: 1px solid var(--border);
		background: var(--surface);
	}
	label {
		cursor: pointer;
		color: var(--accent);
		font-weight: 650;
		font-size: 0.82rem;
	}
	input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	span {
		color: var(--text-secondary);
		font-size: 0.78rem;
	}
	.secondary {
		background: transparent;
		color: var(--accent);
		border: 1px solid var(--border);
	}
	small {
		color: var(--text-secondary);
		font-size: 0.68rem;
	}
</style>
