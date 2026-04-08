export type JsonRecord = Record<string, unknown>;

export function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null;
}

export function toStringValue(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '');
}

export function toNumberValue(value: unknown): number {
  return typeof value === 'number' ? value : Number(value ?? 0);
}

export function toNullableStringValue(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  return toStringValue(value);
}

export function toBooleanValue(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return value === 1;
  }

  return value === 'true' || value === '1';
}

export function toOptionalTrimmedString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}
