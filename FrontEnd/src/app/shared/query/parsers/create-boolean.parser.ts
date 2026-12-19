export function createBooleanParser() {
  return (value: unknown): boolean | undefined => {
    if (typeof value !== 'string') return undefined;

    const normalized = value.trim().toLowerCase();

    if (normalized === 'true') return true;
    if (normalized === 'false') return false;

    return undefined;
  };
}
