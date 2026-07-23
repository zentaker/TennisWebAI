<script lang="ts">
	import SessionDetail from '$lib/components/sessions/SessionDetail.svelte';
	import { page } from '$app/state';
</script>

<svelte:head><title>Detalle de sesión · TennisWebAI</title></svelte:head>
<SessionDetail sessionId={page.params.sessionId ?? ''} />
