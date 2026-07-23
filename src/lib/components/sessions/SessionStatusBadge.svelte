<script lang="ts">
	import { SESSION_STATUS_LABELS, type SessionStatus } from '$lib/session-api/types';
	let { status }: { status: SessionStatus } = $props();
</script>

<span class:complete={status === 'COMPLETE'} class:failed={status === 'FAILED'}
	>{SESSION_STATUS_LABELS[status]}</span
>

<style>
	span {
		display: inline-flex;
		padding: 0.25rem 0.5rem;
		border-radius: 999px;
		background: #24343c;
		color: var(--warning);
		font-size: 0.8rem;
		font-weight: 750;
	}
	.complete {
		color: var(--success);
	}
	.failed {
		color: var(--error);
	}
</style>
