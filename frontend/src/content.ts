export function getVisibleHints(hints: readonly string[], visibleCount: number): string[] {
  const count = Number.isFinite(visibleCount)
    ? Math.max(0, Math.min(hints.length, Math.trunc(visibleCount)))
    : 0;
  return hints.slice(0, count);
}

export function isSolutionVisible(completed: boolean, explicitRequest: boolean): boolean {
  return completed || explicitRequest;
}
