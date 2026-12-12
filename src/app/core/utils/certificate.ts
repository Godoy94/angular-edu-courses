/** Gera um código de verificação determinístico (hash FNV-1a) para o certificado fictício. */
export function certificateCode(
  courseId: string,
  completedAt: string,
  studentName: string,
): string {
  const input = `${courseId}|${completedAt}|${studentName.trim().toLowerCase()}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const hex = hash.toString(16).toUpperCase().padStart(8, '0');
  return `TS-${hex.slice(0, 4)}-${hex.slice(4)}`;
}
