import type { AnalysisBundleManifestV1, OverlayCapability } from '$lib/bundle';

const overlays = [
	['ball-marker', 'Ball marker', 'ball_track.jsonl'],
	['raw-trail', 'Raw ball trail', 'ball_track.jsonl'],
	['smoothed-trail', 'Smoothed ball trail', 'ball_track.jsonl con source smoothed'],
	['bounces', 'Bounces', 'events.jsonl'],
	['contacts', 'Contacts', 'events.jsonl'],
	['player-skeleton', 'Player skeleton', 'poses.jsonl'],
	['player-tracks', 'Player tracks', 'player_tracks.jsonl'],
	['shot-labels', 'Shot labels', 'events.jsonl con labels compatibles']
] as const;

export function getOverlayCapabilities(manifest?: AnalysisBundleManifestV1): OverlayCapability[] {
	const paths = new Set(Object.values(manifest?.files ?? {}).map((entry) => entry.path));
	return overlays.map(([id, label, requiredFile]) => ({
		id,
		label,
		requiredFile,
		dataAvailable: paths.has(requiredFile.split(' ')[0]),
		implemented: false,
		enabled: false
	}));
}
