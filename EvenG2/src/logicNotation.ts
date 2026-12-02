const PRECOMPOSED_MACRONS: Readonly<Record<string, string>> = {
  Ā: 'A', ā: 'a',
  Ē: 'E', ē: 'e',
  Ī: 'I', ī: 'i',
  Ō: 'O', ō: 'o',
  Ū: 'U', ū: 'u',
  Ȳ: 'Y', ȳ: 'y',
}

/**
 * G2's firmware text font does not contain the generic combining overline glyph.
 * Convert common visual-negation spellings to unambiguous ASCII for CS 0447.
 */
export function normalizeLogicNotation(text: string, enabled: boolean): string {
  if (!enabled || !text) return text

  let normalized = text
    .replace(/\\(?:overline|bar)\s*\{([^{}]+)\}/gu, 'NOT($1)')
    .replace(/\\(?:overline|bar)\s+([A-Za-z0-9])/gu, 'NOT($1)')
    .replace(/([A-Za-z0-9])[\u0304\u0305\u00AF\u203E]/gu, 'NOT($1)')
    .replace(/¬\s*\(([^()]+)\)/gu, 'NOT($1)')
    .replace(/¬\s*([A-Za-z0-9])/gu, 'NOT($1)')

  normalized = Array.from(normalized, (character) => {
    const base = PRECOMPOSED_MACRONS[character]
    return base ? `NOT(${base})` : character
  }).join('')

  return normalized
}
