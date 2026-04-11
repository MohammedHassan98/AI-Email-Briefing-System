function extractJsonSegment(
  rawText: string,
  openingCharacter: string,
  closingCharacter: string,
  segmentLabel: string,
): string {
  const start = rawText.indexOf(openingCharacter);
  const end = rawText.lastIndexOf(closingCharacter);

  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Response did not contain a valid ${segmentLabel}: ${rawText}`);
  }

  return rawText.substring(start, end + 1);
}

export function extractJsonArray(rawText: string): string {
  return extractJsonSegment(rawText, '[', ']', 'JSON array');
}

export function extractJsonObject(rawText: string): string {
  return extractJsonSegment(rawText, '{', '}', 'JSON object');
}
