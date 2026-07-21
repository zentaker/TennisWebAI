import type { BundleLoadState, BundleValidationIssue } from './types';

export class BundleLoadError extends Error {
	constructor(
		public readonly state: BundleLoadState,
		public readonly issues: BundleValidationIssue[]
	) {
		super(issues.map((issue) => issue.message).join('; '));
	}
}
