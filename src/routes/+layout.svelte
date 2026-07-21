<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<style global>
	:root {
		font-family: Inter, ui-sans-serif, system-ui, sans-serif;
		color-scheme: dark;
		--background: #081015;
		--surface: #0f1a21;
		--surface-strong: #13232c;
		--border: #29404c;
		--text-primary: #edf5f7;
		--text-secondary: #9fb2bb;
		--accent: #50d6b1;
		--success: #65df9c;
		--warning: #f3c76b;
		--error: #ff7b82;
		--focus-ring: #86bfff;
		background: var(--background);
		color: var(--text-primary);
	}
	* {
		box-sizing: border-box;
	}
	:global(body) {
		margin: 0;
		min-width: 320px;
		min-height: 100vh;
		background: radial-gradient(circle at 70% 0, #102b31 0, transparent 34%), var(--background);
	}
	:global(button) {
		font: inherit;
		background: var(--accent);
		color: #062019;
		border: 0;
		border-radius: 0.35rem;
		padding: 0.5rem 0.8rem;
		font-weight: 750;
		cursor: pointer;
	}
	:global(button:disabled) {
		cursor: not-allowed;
		opacity: 0.55;
	}
	:global(button:focus-visible),
	:global(input:focus-visible),
	:global(label:focus-within) {
		outline: 2px solid var(--focus-ring);
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		*,
		*::before,
		*::after {
			scroll-behavior: auto !important;
			animation-duration: 0.01ms !important;
			transition-duration: 0.01ms !important;
		}
	}
</style>
