<script lang="ts">
	let {
		label,
		tone = 'neutral'
	}: { label: string; tone?: 'neutral' | 'success' | 'warning' | 'error' } = $props();
</script>

<span class="badge {tone}">{label}</span>

<style>
	.badge {
		display: inline-flex;
		border: 1px solid var(--border);
		border-radius: 999px;
		padding: 0.2rem 0.55rem;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.success {
		color: var(--success);
		border-color: color-mix(in srgb, var(--success), transparent 45%);
	}
	.warning {
		color: var(--warning);
	}
	.error {
		color: var(--error);
	}
</style>
