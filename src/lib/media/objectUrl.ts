export function replaceObjectUrl(current: string | null, file?: Blob): string | null {
	if (current) URL.revokeObjectURL(current);
	return file ? URL.createObjectURL(file) : null;
}
