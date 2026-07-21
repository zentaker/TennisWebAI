<script lang="ts">
	import type { BundleValidationResult } from '$lib/bundle';
	let { validation }: { validation: BundleValidationResult } = $props();
</script>

<div class="quality">
	<strong>Data quality</strong><span
		>{validation.valid
			? 'Schema, checksum, fingerprint y coherencia aprobados.'
			: 'Bundle no válido.'}</span
	>
</div>

<style>
	.quality {
		padding: 1rem;
		display: flex;
		gap: 1rem;
		align-items: center;
	}
	.quality span {
		color: var(--text-secondary);
		font-size: 0.8rem;
	}
</style>
