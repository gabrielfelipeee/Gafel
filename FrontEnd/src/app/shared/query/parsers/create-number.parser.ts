const NUMBER_REGEX = /^\d+(\.\d+)?$/;

export function createNumberParser(min: number, max: number) {
  return (value: unknown): number | undefined => {
    if (typeof value !== 'number' && typeof value !== 'string') return undefined;

    const normalized = String(value).trim();

    if (!NUMBER_REGEX.test(normalized)) return undefined;

    const parsed = Number(normalized);

    if (!Number.isFinite(parsed) || parsed <= 0 || parsed < min || parsed > max) return undefined;

    return parsed;
  };
}
