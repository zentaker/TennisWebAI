<script lang="ts">
	import { BundleLoadError, loadBundleFiles, loadIncludedFixture } from '$lib/bundle';
	import { createSessionState } from '$lib/state/sessionState.svelte';
	import { createViewerState, type ViewerTab } from '$lib/state/viewerState.svelte';
	import { getOverlayCapabilities } from '$lib/visualization/overlayCapabilities';
	import BundleLoader from './BundleLoader.svelte';
	import CourtMapPanel from './CourtMapPanel.svelte';
	import DataQualityPanel from './DataQualityPanel.svelte';
	import EventTimeline from './EventTimeline.svelte';
	import OverlayControls from './OverlayControls.svelte';
	import RallySidebar from './RallySidebar.svelte';
	import SessionHeader from './SessionHeader.svelte';
	import SessionOverview from './SessionOverview.svelte';
	import VideoPanel from './VideoPanel.svelte';
	const sessionState = createSessionState();
	const viewerState = createViewerState();
	const overlays = $derived(getOverlayCapabilities(sessionState.manifest));
	async function load(action: () => ReturnType<typeof loadIncludedFixture>) {
		sessionState.setLoading();
		try {
			sessionState.setBundle(await action());
		} catch (error) {
			if (error instanceof BundleLoadError) sessionState.setError(error.state, error.issues);
			else
				sessionState.setError('LOAD_FAILED', [
					{ code: 'LOAD_FAILED', message: error instanceof Error ? error.message : 'Load failed' }
				]);
		}
	}
	function loadFiles(files: File[], source: 'local-directory' | 'drag-and-drop') {
		void load(() => loadBundleFiles(files, source));
	}
	const tabs: [ViewerTab, string][] = [
		['overview', 'Overview'],
		['metrics', 'Metrics'],
		['patterns', 'Patterns'],
		['quality', 'Data quality']
	];
</script>

<SessionHeader manifest={sessionState.manifest} session={sessionState.session} />
<BundleLoader
	loading={sessionState.loadState === 'LOADING'}
	onfixture={() => void load(loadIncludedFixture)}
	onfiles={loadFiles}
/>
{#if sessionState.loadState === 'IDLE'}<main class="welcome">
		<h1>Frozen Analysis Bundle V1 viewer</h1>
		<p>
			Carga la fixture contractual o selecciona un bundle local. Los archivos permanecen en este
			navegador.
		</p>
	</main>
{:else if sessionState.loadState === 'LOADING'}<main class="welcome" aria-busy="true">
		Validando bundle…
	</main>
{:else if sessionState.loadState !== 'VALID'}<main class="welcome error" role="alert">
		<h1>{sessionState.loadState}</h1>
		{#each sessionState.errors as error (error.code + error.message)}<p>{error.message}</p>{/each}
	</main>
{:else if sessionState.manifest && sessionState.session && sessionState.rallies}
	<main class="viewer">
		<div class="workspace">
			<div class="panel rallies"><RallySidebar rallies={sessionState.rallies} /></div>
			<div class="panel video">
				<VideoPanel
					reference={sessionState.manifest.source_video}
					attachmentState={sessionState.videoAttachment}
					onstate={sessionState.setVideoAttachment}
				/>
			</div>
			<div class="panel court"><CourtMapPanel /></div>
		</div>
		<div class="panel timeline"><EventTimeline /></div>
		<OverlayControls capabilities={overlays} />
		<section class="details">
			<nav aria-label="Analysis views">
				{#each tabs as [id, label] (id)}<button
						class:active={viewerState.activeTab === id}
						onclick={() => viewerState.setActiveTab(id)}>{label}</button
					>{/each}
			</nav>
			{#if viewerState.activeTab === 'overview'}<SessionOverview
					manifest={sessionState.manifest}
					session={sessionState.session}
					rallies={sessionState.rallies}
				/>{:else if viewerState.activeTab === 'quality'}<DataQualityPanel
					validation={{ valid: true, state: 'VALID', issues: [] }}
				/>{:else}<div class="future">
					Disponible en una etapa posterior. No se muestran métricas simuladas.
				</div>{/if}
		</section>
	</main>{/if}

<style>
	.viewer {
		padding: 0.75rem;
		display: grid;
		gap: 0.75rem;
	}
	.workspace {
		display: grid;
		grid-template-columns: minmax(12rem, 18%) minmax(28rem, 1fr) minmax(16rem, 25%);
		height: 17rem;
		gap: 0.75rem;
	}
	.panel,
	.details {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 0.55rem;
		overflow: hidden;
	}
	.timeline {
		height: 8.5rem;
	}
	.details nav {
		display: flex;
		border-bottom: 1px solid var(--border);
	}
	nav button {
		border: 0;
		border-right: 1px solid var(--border);
		border-radius: 0;
		background: transparent;
		color: var(--text-secondary);
		padding: 0.75rem 1rem;
	}
	nav button.active {
		color: var(--accent);
		box-shadow: inset 0 -2px var(--accent);
	}
	.future,
	.welcome {
		padding: 3rem;
		text-align: center;
		color: var(--text-secondary);
	}
	.welcome h1 {
		color: var(--text-primary);
	}
	.error h1,
	.error p {
		color: var(--error);
	}
	@media (max-width: 900px) {
		.workspace {
			grid-template-columns: 1fr 1fr;
			height: auto;
		}
		.rallies {
			grid-row: 1/3;
		}
		.video,
		.court {
			min-height: 14rem;
		}
	}
</style>
