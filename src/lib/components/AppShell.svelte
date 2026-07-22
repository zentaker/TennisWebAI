<script lang="ts">
	import {
		BundleLoadError,
		loadBundleFiles,
		loadEmptyContractFixture,
		loadRealSingleRallyFixture,
		type LoadedBundle
	} from '$lib/bundle';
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
	import MetricsPanel from './MetricsPanel.svelte';
	const sessionState = createSessionState();
	const viewerState = createViewerState();
	const overlays = $derived(getOverlayCapabilities(sessionState.manifest));
	async function load(action: () => Promise<LoadedBundle>) {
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
	onreal={() => void load(loadRealSingleRallyFixture)}
	onempty={() => void load(loadEmptyContractFixture)}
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
			<div class="panel rallies">
				<RallySidebar
					rallies={sessionState.rallies}
					selected={sessionState.selectedRallyId}
					onselect={sessionState.selectRally}
				/>
			</div>
			<div class="panel video">
				<VideoPanel
					reference={sessionState.manifest.source_video}
					attachmentState={sessionState.videoAttachment}
					onstate={sessionState.setVideoAttachment}
				/>
			</div>
			<div class="panel court">
				<CourtMapPanel
					court={sessionState.analysis?.courtMap}
					track={sessionState.rallyTrack}
					events={sessionState.rallyEvents}
					alignment={sessionState.evidence?.eventTrackAlignment}
					selected={sessionState.selectedEventId}
				/>
			</div>
		</div>
		<div class="panel timeline">
			<EventTimeline
				rally={sessionState.selectedRally}
				events={sessionState.rallyEvents}
				alignment={sessionState.evidence?.eventTrackAlignment}
				selected={sessionState.selectedEventId}
				onselect={sessionState.selectEvent}
			/>
		</div>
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
					analysis={sessionState.analysis}
					evidence={sessionState.evidence}
				/>{:else if viewerState.activeTab === 'quality'}<DataQualityPanel
					manifest={sessionState.manifest}
					session={sessionState.session}
					analysis={sessionState.analysis}
					evidence={sessionState.evidence}
				/>{:else if viewerState.activeTab === 'metrics' && sessionState.analysis}<MetricsPanel
					metrics={sessionState.analysis.metrics}
					track={sessionState.rallyTrack}
				/>{:else if viewerState.activeTab === 'patterns'}<div class="future">
					Los patrones tácticos todavía no fueron calculados.
				</div>{:else}<div class="future">
					Disponible después de procesar una sesión. No se muestran métricas simuladas.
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
