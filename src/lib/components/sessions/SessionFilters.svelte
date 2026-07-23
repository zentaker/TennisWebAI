<script lang="ts">
	import type { SessionFilters as Filters, SessionStatus } from '$lib/session-api/types';
	let { filters, onchange }: { filters: Filters; onchange: (filters: Filters) => void } = $props();
	const statuses: SessionStatus[] = [
		'DRAFT',
		'AWAITING_UPLOAD',
		'UPLOADING',
		'UPLOADED',
		'QUEUED',
		'PROCESSING',
		'COMPLETE',
		'PARTIAL',
		'FAILED'
	];
</script>

<div class="filters">
	<label
		>Estado <select
			value={filters.status ?? ''}
			onchange={(event) =>
				onchange({
					...filters,
					status: (event.currentTarget.value || undefined) as SessionStatus | undefined,
					cursor: undefined
				})}
			><option value="">Todos</option>{#each statuses as status (status)}<option value={status}
					>{status}</option
				>{/each}</select
		></label
	>
	<label
		>Orden <select
			value={filters.order}
			onchange={(event) =>
				onchange({
					...filters,
					order: event.currentTarget.value as 'newest' | 'oldest',
					cursor: undefined
				})}
			><option value="newest">Más recientes</option><option value="oldest">Más antiguas</option
			></select
		></label
	>
</div>

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}
	label {
		display: grid;
		gap: 0.3rem;
		color: var(--text-secondary);
	}
	select {
		padding: 0.5rem;
		border: 1px solid var(--border);
		border-radius: 0.35rem;
		color: var(--text-primary);
		background: var(--surface);
	}
</style>
