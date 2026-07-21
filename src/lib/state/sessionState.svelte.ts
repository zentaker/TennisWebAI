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
	let selectedRally = $state<number>();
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
		get selectedRally() {
			return selectedRally;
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
		selectRally(value?: number) {
			selectedRally = value;
		}
	};
}

export type SessionState = ReturnType<typeof createSessionState>;
