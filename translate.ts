const MYMEMORY_ENDPOINT = 'https://api.mymemory.translated.net/get';
const MAX_CHUNK_LEN = 420;

async function translateChunkHeToEn(
  text: string,
  timeoutMs = 4500
): Promise<string | null> {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${MYMEMORY_ENDPOINT}?q=${encodeURIComponent(
      trimmed
    )}&langpair=he|en`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const translated = data?.responseData?.translatedText;
    if (!translated || data?.responseStatus === 403 || data?.responseStatus === 429) {
      return null;
    }
    return translated;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Translates Hebrew text to English via the free MyMemory API.
 * Splits long multi-line text into chunks <= 420 chars to stay within API limits.
 * Returns null silently if offline or if any request fails.
 */
export async function translateHeToEn(text: string): Promise<string | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }
  const trimmed = text.trim();
  if (!trimmed) return '';

  if (trimmed.length <= MAX_CHUNK_LEN) {
    return translateChunkHeToEn(trimmed);
  }

  // Split by lines and group into safe chunks
  const lines = trimmed.split('\n');
  const chunks: string[] = [];
  let current = '';

  for (const line of lines) {
    if (!current) {
      current = line;
    } else if (current.length + 1 + line.length <= MAX_CHUNK_LEN) {
      current += `\n${line}`;
    } else {
      chunks.push(current);
      current = line;
    }
  }
  if (current) chunks.push(current);

  const translatedParts: string[] = [];
  for (const chunk of chunks) {
    const part = await translateChunkHeToEn(chunk);
    if (part === null) return null;
    translatedParts.push(part);
  }

  return translatedParts.join('\n');
}
