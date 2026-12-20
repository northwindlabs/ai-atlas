// Is the quote visible when the page opens? Text inside a pop-up, collapsed
// section or hidden tab is on the page, but a highlight link can't reach it.
// A heuristic: CSS in stylesheets can hide things too, which this can't see.

import { decodeEntities, quoteInHtml } from './text.mjs';

/** Elements that never have a closing tag. */
const VOID_ELEMENTS = new Set(
  'area base br col embed hr img input link meta source track wbr'.split(' ')
);

const POPUP_CLASSES = [
  'modal',
  'overlay',
  'popup',
  'pop-up',
  'lightbox',
  'drawer',
  'offcanvas',
  'ov',
];
const COLLAPSED_CLASSES = [
  'collapse',
  'accordion-body',
  'accordion-content',
  'accordion-panel',
  'accordion-collapse',
];

/** Why an element hides its content on load, or null. */
function hides(tagName, attributes) {
  const lowerAttributes = attributes.toLowerCase();
  // Whole class names only: "border-collapse" is styling, "collapse" hides.
  const classes = new Set(
    (lowerAttributes.match(/class\s*=\s*["']([^"']*)["']/)?.[1] ?? '').split(
      /\s+/
    )
  );
  const hasClass = (names) => names.some((name) => classes.has(name));

  if (tagName === 'template') return 'hidden content';
  if (tagName === 'details' && !/\sopen\b/.test(lowerAttributes))
    return 'a collapsed section';
  if (/role\s*=\s*["']?dialog|aria-modal\s*=\s*["']?true/.test(lowerAttributes))
    return 'a pop-up';
  if (hasClass(POPUP_CLASSES)) return 'a pop-up';
  if (hasClass(COLLAPSED_CLASSES)) return 'a collapsed section';
  if (
    classes.has('tab-pane') ||
    /role\s*=\s*["']?tabpanel/.test(lowerAttributes)
  )
    return 'a tab';
  if (
    /(^|\s)hidden(\s|=|$)|aria-hidden\s*=\s*["']?true|display\s*:\s*none|visibility\s*:\s*hidden/.test(
      lowerAttributes
    )
  )
    return 'hidden content';
  return null;
}

/** The elements that are open at a position in the HTML, outermost first. */
function openElements(html, position) {
  const openStack = [];
  const tagPattern = /<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g;
  let tag;
  while ((tag = tagPattern.exec(html)) && tag.index < position) {
    const [, closingSlash, rawName, attributes] = tag;
    const tagName = rawName.toLowerCase();
    if (closingSlash) {
      const openedAt = openStack
        .map((element) => element.tagName)
        .lastIndexOf(tagName);
      if (openedAt >= 0) openStack.length = openedAt;
    } else if (
      !VOID_ELEMENTS.has(tagName) &&
      !attributes.trim().endsWith('/')
    ) {
      openStack.push({ tagName, attributes });
    }
  }
  return openStack;
}

/** The HTML with scripts and styles blanked out, keeping positions. */
const withoutScripts = (html) =>
  decodeEntities(html).replace(
    /<(script|style|noscript)[\s\S]*?<\/\1>/gi,
    (block) => ' '.repeat(block.length)
  );

/** Where the quote is hidden, e.g. "a pop-up", or null if visible on load. */
export function hiddenIn(html, quote) {
  const visibleHtml = withoutScripts(html);
  const match = quoteInHtml(quote).exec(visibleHtml);
  if (!match) return null;
  const ancestors = openElements(visibleHtml, match.index);
  const insideSummary = ancestors.some(
    (element) => element.tagName === 'summary'
  );
  for (const element of ancestors) {
    const reason = hides(element.tagName, element.attributes);
    // Text in a <summary> is the visible part of a <details>.
    if (reason === 'a collapsed section' && insideSummary) continue;
    if (reason) return reason;
  }
  return null;
}
