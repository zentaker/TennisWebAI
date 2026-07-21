import type { AnalysisBundleManifestV1 } from '$lib/bundle';
export const hasCourtMap = (manifest?: AnalysisBundleManifestV1) =>
	Object.values(manifest?.files ?? {}).some((entry) => entry.path === 'court_map.json');
