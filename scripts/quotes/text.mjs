// Comparing quotes with page text. Whitespace, quote styles, dash styles and
// the " · " / "•" that join table cells don't count.

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  // Typographic ones that sites write as names, e.g. "&ndash;" on Zendesk help pages.
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  shy: '',
};

/** Turns HTML entities like &amp; and &#39; into characters. */
export function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (fullMatch, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (fullMatch, decimal) =>
      String.fromCodePoint(Number(decimal))
    )
    .replace(/&(\w+);/g, (entity, name) => ENTITIES[name] ?? entity);
}

/** Page HTML or a quote, reduced to what matters for comparing them. */
export function normalise(text) {
  return decodeEntities(
    text
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      // Markdown pages: "[link text](address)" reads as "link text".
      .replace(/\[([^\]]*)\]\([^)\s]*\)/g, '$1')
  )
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐‑–—]/g, '-')
    .replace(/[·•]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

/** True if the quote is in the (already normalised) page text. */
export const contains = (pageText, quote) =>
  pageText.includes(normalise(quote));

/** A regex piece matching one character of a quote, in any quote or dash style. */
function characterPattern(character) {
  if (/['‘’]/.test(character)) return "['‘’]";
  if (/["“”]/.test(character)) return '["“”]';
  if (/[-‐‑–—]/.test(character)) return '[-‐‑–—]';
  return character.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

/**
 * A pattern that finds the quote in raw HTML, allowing tags, whitespace and
 * cell separators between its characters. Used to see where it sits.
 */
export function quoteInHtml(quote) {
  const characters = [...quote.replace(/[·•]/g, '').replace(/\s+/g, '')];
  const anythingBetween = '(?:\\s|<[^>]*>|[·•]|&nbsp;)*';
  return new RegExp(
    characters.map(characterPattern).join(anythingBetween),
    'i'
  );
}

/** The quote shortened for one line of output. */
export const short = (text) =>
  text.length > 70 ? text.slice(0, 67) + '…' : text;
