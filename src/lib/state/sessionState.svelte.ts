import type {
	AnalysisBundleManifestV1,
	BundleLoadState,
	BundleValidationIssue,
	RalliesV1,
	SessionV1,
	VideoAttachmentState
} from '$lib/bundle';

export function createSessionState() {
	let manifest = $state<AnalysisBundleManifestV1>();
	let session = $state<SessionV1>();
	let rallies = $state<RalliesV1>();
	let loadedFiles = $state<string[]>([]);
	let loadState = $state<BundleLoadState>('IDLE');
	let provenance = $state<string>();
	let videoAttachment = $state<VideoAttachmentState>('NOT_ATTACHED');
	let analysis = $state<import('$lib/bundle').SingleRallyAnalysis>();
	let evidence = $state<import('$lib/bundle').SingleRallyEvidence>();
	let selectedRallyId = $state<string>();
	let selectedEventId = $state<string>();
	let fixtureKind = $state<'empty-contract' | 'real-single-rally' | 'local-bundle'>(
		'empty-contract'
	);
	let errors = $state<BundleValidationIssue[]>([]);
	return {
		get manifest() {
			return manifest;
		},
		get session() {
			return session;
		},
		get rallies() {
			return rallies;
		},
		get loadedFiles() {
			return loadedFiles;
		},
		get loadState() {
			return loadState;
		},
		get provenance() {
			return provenance;
		},
		get videoAttachment() {
			return videoAttachment;
		},
		get analysis() {
			return analysis;
		},
		get evidence() {
			return evidence;
		},
		get selectedRallyId() {
			return selectedRallyId;
		},
		get selectedEventId() {
			return selectedEventId;
		},
		get fixtureKind() {
			return fixtureKind;
		},
		get selectedRally() {
			return rallies?.rallies.find((r) => r.rally_id === selectedRallyId);
		},
		get selectedEvent() {
			return analysis?.events.find((e) => e.event_id === selectedEventId);
		},
		get rallyEvents() {
			return analysis?.events.filter((e) => e.rally_id === selectedRallyId) ?? [];
		},
		get rallyTrack() {
			return analysis?.ballTrack.filter((p) => p.rally_id === selectedRallyId) ?? [];
		},
		get visibleObservations() {
			return analysis?.ballTrack.filter((p) => p.visible) ?? [];
		},
		get interpolatedObservations() {
			return analysis?.ballTrack.filter((p) => p.source === 'interpolated') ?? [];
		},
		get missingObservations() {
			return analysis?.ballTrack.filter((p) => !p.visible && p.source !== 'interpolated') ?? [];
		},
		get errors() {
			return errors;
		},
		setLoading() {
			loadState = 'LOADING';
			errors = [];
		},
		setBundle(bundle: import('$lib/bundle').LoadedBundle) {
			manifest = bundle.manifest;
			session = bundle.session;
			rallies = bundle.rallies;
			analysis = bundle.analysis;
			evidence = bundle.evidence;
			selectedRallyId = bundle.analysis?.rally.rally_id;
			selectedEventId = undefined;
			fixtureKind = bundle.analysis
				? 'real-single-rally'
				: bundle.provenance === 'included-fixture'
					? 'empty-contract'
					: 'local-bundle';
			loadedFiles = [...bundle.files.keys()];
			provenance = bundle.provenance;
			loadState = 'VALID';
			errors = [];
		},
		setError(state: BundleLoadState, issues: BundleValidationIssue[]) {
			loadState = state;
			errors = issues;
		},
		setVideoAttachment(value: VideoAttachmentState) {
			videoAttachment = value;
		},
		selectRally(value?: string) {
			selectedRallyId = value;
			selectedEventId = undefined;
		},
		selectEvent(value?: string) {
			selectedEventId = value;
		}
	};
}

export type SessionState = ReturnType<typeof createSessionState>;
