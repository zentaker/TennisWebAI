export type ViewerTab = 'overview' | 'metrics' | 'patterns' | 'quality';

export function createViewerState() {
	let activeTab = $state<ViewerTab>('overview');
	const overlayToggles = $state<Record<string, boolean>>({});
	let selectedEvent = $state<number>();
	let playbackTime = $state(0);
	const panelVisibility = $state({ rallies: true, court: true, timeline: true });
	return {
		get activeTab() {
			return activeTab;
		},
		get overlayToggles() {
			return overlayToggles;
		},
		get selectedEvent() {
			return selectedEvent;
		},
		get playbackTime() {
			return playbackTime;
		},
		get panelVisibility() {
			return panelVisibility;
		},
		setActiveTab(value: ViewerTab) {
			activeTab = value;
		},
		toggleOverlay(id: string) {
			overlayToggles[id] = !overlayToggles[id];
		},
		setSelectedEvent(value?: number) {
			selectedEvent = value;
		},
		setPlaybackTime(value: number) {
			playbackTime = value;
		},
		setPanelVisibility(name: keyof typeof panelVisibility, visible: boolean) {
			panelVisibility[name] = visible;
		}
	};
}

export type ViewerState = ReturnType<typeof createViewerState>;
