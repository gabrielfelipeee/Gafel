const GUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createGuidParser() {
  return (value: unknown): string | undefined => {
    if (typeof value !== 'string') return undefined;

    const normalized = value.trim();

    return GUID_REGEX.test(normalized) ? normalized : undefined;
  };
}
