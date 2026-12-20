// Checks that every quote in atlas.json still appears, word for word, on its
// source page. A missing quote means the page changed (time to re-check the
// card) or the quote was copied wrong.
//
//   npm run check:quotes                  all services with quotes
//   npm run check:quotes -- Løynd         one service
//   npm run check:quotes -- --write       save the results on each quote (the
//                                         site warns about missing ones) and
//                                         keep copies in the Internet Archive
//   npm run check:quotes -- --write --no-archive
//
// How it reads pages (robots.txt, blocks, Chrome): scripts/quotes/pages.mjs
// How it spots hidden text (pop-ups, collapsed sections): scripts/quotes/hidden.mjs
// How it keeps archive copies: scripts/quotes/archive.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { CHROME, pageFor } from './quotes/pages.mjs';
import { contains, short } from './quotes/text.mjs';
import { hiddenIn } from './quotes/hidden.mjs';
import { archiveQuotes } from './quotes/archive.mjs';

const ATLAS_FILE = new URL('../src/data/atlas.json', import.meta.url);
const args = process.argv.slice(2);
const shouldWrite = args.includes('--write');
const onlyService = args.find((arg) => !arg.startsWith('--'));
const today = new Date().toISOString().slice(0, 10);

/**
 * Checks one quote against its page.
 * found: true (on the page), false (gone) or null (couldn't read the page).
 * hidden: why it can't be highlighted, e.g. "a pop-up" or "loaded later".
 */
async function checkQuote(quote) {
  const page = await pageFor(quote.url, quote.text);
  if (page.error) return { found: null, error: page.error };
  const found = contains(page.text, quote.text);
  // Text that only exists after JavaScript runs (read with Chrome) can't be
  // highlighted either: the browser looks for it before it's there.
  const hidden = found
    ? hiddenIn(page.html, quote.text) || (page.browser ? 'loaded later' : null)
    : null;
  return { found, hidden, browser: found && page.browser };
}

/** One line of output for a checked quote. */
function report(item, quote, result) {
  const where = `${item.name} · ${quote.for}`;
  if (result.error)
    return `?  ${item.name} · ${quote.url} · ${result.error} (check by hand)`;
  if (result.found && result.hidden) {
    const why =
      result.hidden === 'loaded later'
        ? 'loaded by JavaScript'
        : `in ${result.hidden}`;
    return `◐  ${where} · ${why}, can't be highlighted · "${short(quote.text)}"`;
  }
  if (result.found)
    return `✓  ${where} · "${short(quote.text)}"${result.browser ? ' (read with Chrome)' : ''}`;
  return `✗  ${where} · not on ${quote.url}\n   "${short(quote.text)}"`;
}

/** Saves the result on the quote, so the site can show it. */
function record(quote, result) {
  Object.assign(quote, { checked: today, found: result.found });
  if (result.hidden) quote.hidden = result.hidden;
  else delete quote.hidden;
}

/** Which counter a result adds to. */
function outcome(result) {
  if (result.error) return 'blocked';
  if (!result.found) return 'missing';
  return result.hidden ? 'hidden' : 'found';
}

// ---- Run -----------------------------------------------------------------

const atlas = JSON.parse(readFileSync(ATLAS_FILE, 'utf8'));
const quotesToCheck = atlas.items
  .filter(
    (item) => item.quotes?.length && (!onlyService || item.name === onlyService)
  )
  .flatMap((item) =>
    // A quote without a URL was given by the company in writing: nothing to fetch.
    item.quotes.filter((quote) => quote.url).map((quote) => ({ item, quote }))
  );

const count = { found: 0, hidden: 0, missing: 0, blocked: 0, chrome: 0 };
const builtByJavaScript = new Set();
for (const { item, quote } of quotesToCheck) {
  const result = await checkQuote(quote);
  if (shouldWrite) record(quote, result);
  if (result.browser) {
    count.chrome++;
    builtByJavaScript.add(quote.url);
  }
  count[outcome(result)]++;
  console.log(report(item, quote, result));
}

console.log(
  `\n${count.found} found, ${count.hidden} found but hidden on the page, ${count.missing} missing, ${count.blocked} could not be fetched` +
    (count.chrome ? ` (${count.chrome} read with Chrome)` : '') +
    (CHROME
      ? ''
      : '\nNo Chrome found: pages that need JavaScript need a browser. Set CHROME_PATH or run locally.')
);

/** Writes the atlas with what this run found on each quote. */
function saveAtlas() {
  writeFileSync(ATLAS_FILE, JSON.stringify(atlas, null, 2) + '\n');
}

// The check results are saved before the archive step, which can be slow when
// the archive is busy: stopping it then loses only the archive copies.
if (shouldWrite) {
  saveAtlas();
  console.log(
    'Saved the results in atlas.json (run prettier before committing).'
  );
  if (!args.includes('--no-archive')) {
    await archiveQuotes(
      quotesToCheck.map(({ quote }) => quote),
      builtByJavaScript
    );
    saveAtlas();
    console.log('Saved the archive copies in atlas.json.');
  }
}
if (count.missing) process.exitCode = 1;
