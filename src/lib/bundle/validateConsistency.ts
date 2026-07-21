import type {
	AnalysisBundleManifestV1,
	BundleValidationIssue,
	RalliesV1,
	SessionV1
} from './types';

export function validateConsistency(
	manifest: AnalysisBundleManifestV1,
	session: SessionV1,
	rallies: RalliesV1
) {
	const issues: BundleValidationIssue[] = [];
	const compare = (condition: boolean, code: string, message: string) => {
		if (!condition) issues.push({ code, message });
	};
	compare(
		session.session_id === manifest.session_id,
		'SESSION_ID_MISMATCH',
		'Session ID differs from manifest'
	);
	compare(
		session.processing_profile === manifest.processing_profile,
		'PROFILE_MISMATCH',
		'Processing profile differs from manifest'
	);
	compare(
		session.surface === manifest.surface,
		'SURFACE_MISMATCH',
		'Surface differs from manifest'
	);
	compare(
		session.source_video.display_name === manifest.source_video.display_name,
		'SOURCE_NAME_MISMATCH',
		'Source video name differs from manifest'
	);
	compare(
		session.source_video.sha256 === manifest.source_video.sha256,
		'SOURCE_SHA_MISMATCH',
		'Source video checksum differs from manifest'
	);
	compare(
		rallies.session_id === manifest.session_id,
		'RALLIES_SESSION_ID_MISMATCH',
		'Rallies session ID differs from manifest'
	);
	return issues;
}
