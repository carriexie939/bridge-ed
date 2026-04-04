/** Strip grade prefix from `G9 · Math` style lines — show subject for families (matches Knowledge). */
export function subjectOnlyFromLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed) return '';
  const parts = trimmed
    .split(' · ')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? trimmed;
  const [first, ...rest] = parts;
  const gradeLike = Boolean(first && /^G\d+/i.test(first));
  return gradeLike && rest.length ? rest.join(' · ') : trimmed;
}
