// Schema check for src/data/atlas.json (run: npm run check:data).
// Enforces the Atlas data model and principles: allowed values,
// required fields, and at least one source for every listed item.
import { readFileSync } from 'node:fs';

const data = JSON.parse(
  readFileSync(new URL('../src/data/atlas.json', import.meta.url), 'utf8')
);
const errors = [];
const warnings = [];
const err = (name, msg) => errors.push(`${name}: ${msg}`);
const warn = (name, msg) => warnings.push(`${name}: ${msg}`);

const SOV = [0, 1, 2, 3, null];
const AI = ['eu', 'open', 'mixed', 'us', 'choice', 'unk'];
const EVIDENCE = ['policy', 'website', 'none'];
const STATUS = ['listed', 'proposed', 'drop', 'watch', 'rejected'];
const cats = new Set(Object.keys(data.categories || {}));

if (!/^\d{4}-\d{2}-\d{2}$/.test(data.checked || ''))
  errors.push('top-level "checked" must be a YYYY-MM-DD date');
if (!Array.isArray(data.items)) errors.push('"items" must be an array');

const seen = new Set();
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const QUOTE_FOR = ['company', 'hosting', 'region', 'ai', 'other'];

/**
 * Once a card has quotes, each main fact should have one (like Wikipedia's
 * "citation needed"). Unknown facts don't need one.
 */
function checkQuoteCoverage(item, name) {
  if (!Array.isArray(item.quotes) || !item.quotes.length) return;
  const hasQuoteFor = (fact) => item.quotes.some((quote) => quote.for === fact);
  const isUnknown = (value) =>
    !value || /^(unknown|unverified|not )/i.test(value);
  const factsThatNeedAQuote = [
    ['company', true],
    ['hosting', !isUnknown(item.provider)],
    ['ai', item.ai?.c !== 'unk'],
    ['region', !!item.regionChoice],
  ];
  for (const [fact, applies] of factsThatNeedAQuote)
    if (applies && !hasQuoteFor(fact))
      warn(name, `has quotes, but none for ${fact}`);
}

/** Checks the fields of one quote. */
function checkQuote(item, name, quote) {
  if (quote.url === undefined) {
    // A statement the company gave in writing: added by hand only.
    if (!DATE.test(quote.confirmed ?? ''))
      err(name, 'a quote without a URL needs a "confirmed" YYYY-MM-DD date');
  } else if (!item.sources?.includes(quote.url))
    err(name, `quote URL is not one of the sources: ${quote.url}`);
  const hasValidArchive =
    /^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(quote.archive?.url) &&
    DATE.test(quote.archive?.date);
  if (quote.archive !== undefined && !hasValidArchive)
    err(name, 'quote "archive" needs a web.archive.org url and a date');
  for (const field of ['hidden', 'where', 'note'])
    if (quote[field] !== undefined && typeof quote[field] !== 'string')
      err(name, `quote "${field}" must be text`);
  if (
    typeof quote.text !== 'string' ||
    quote.text.length < 10 ||
    quote.text.length > 400
  )
    err(name, 'quote text must be 10–400 characters');
  if (quote.checked !== undefined && !DATE.test(quote.checked))
    err(name, 'quote "checked" must be a YYYY-MM-DD date');
  if (quote.reviewed !== undefined && !DATE.test(quote.reviewed))
    err(name, 'quote "reviewed" must be a YYYY-MM-DD date');
  if (quote.found !== undefined && ![true, false, null].includes(quote.found))
    err(name, 'quote "found" must be true, false or null');
  if (!QUOTE_FOR.includes(quote.for))
    err(name, `quote "for" must be ${QUOTE_FOR.join(', ')}`);
}

/** Checks a card's list of quotes. */
function checkQuotes(item, name) {
  if (item.quotes === undefined) return;
  if (!Array.isArray(item.quotes)) return err(name, '"quotes" must be a list');
  for (const quote of item.quotes) checkQuote(item, name, quote);
}

for (const i of data.items || []) {
  const n = i.name || '(no name)';
  // The public file must never carry internal research: that lives in the
  // gitignored data-internal/ folder.
  for (const f of ['note', 'change', 'newLink', 'readIssue'])
    if (f in i)
      err(
        n,
        `"${f}" is internal: move it to data-internal/atlas-internal.json`
      );
  // "proposed" is how contributors submit a service; the site hides it until
  // a maintainer sets it to "listed".
  if (i.status !== 'listed' && i.status !== 'proposed')
    err(
      n,
      `only listed or proposed services belong in the public file (status "${i.status}"); keep others in data-internal/`
    );
  if (seen.has(n)) err(n, 'duplicate name');
  seen.add(n);
  const live = i.status === 'listed' || i.status === 'proposed';
  for (const f of live ? ['name', 'desc', 'link', 'country'] : ['name', 'link'])
    if (typeof i[f] !== 'string' || !i[f].trim()) err(n, `missing "${f}"`);
  try {
    new URL(i.link);
  } catch {
    err(n, `"link" is not a URL: ${i.link}`);
  }
  if (!Array.isArray(i.cats) || !i.cats.length)
    err(n, '"cats" must be a non-empty list');
  else i.cats.forEach((c) => cats.has(c) || err(n, `unknown category "${c}"`));
  if (!SOV.includes(i.sov)) err(n, `"sov" must be one of ${SOV.join(', ')}`);
  if (!i.ai || !AI.includes(i.ai.c))
    err(n, `"ai.c" must be one of ${AI.join(', ')}`);
  if (!EVIDENCE.includes(i.evidence))
    err(n, `"evidence" must be one of ${EVIDENCE.join(', ')}`);
  if (!STATUS.includes(i.status))
    err(n, `"status" must be one of ${STATUS.join(', ')}`);
  if (!Array.isArray(i.labels)) err(n, '"labels" must be a list');
  const isUrl = (u) => {
    try {
      new URL(u);
      return true;
    } catch {
      return false;
    }
  };
  if (i.fullyEuropean) {
    const fe = i.fullyEuropean;
    if (!isUrl(fe.legalEntityProof))
      err(n, 'fullyEuropean.legalEntityProof must be a URL');
    if (!isUrl(fe.hostingProof))
      err(n, 'fullyEuropean.hostingProof must be a URL');
    if (!fe.scope) err(n, 'fullyEuropean.scope is required');
    // The badge also needs the rule: European-owned servers, non-US legal entity, European AI.
    const legalOk =
      i.legal && !['unverified', 'unknown', '🇺🇸'].includes(i.legal);
    if (i.sov !== 3 || !legalOk || !['eu', 'open'].includes(i.ai?.c))
      err(
        n,
        'marked fullyEuropean but fails the rule (sov 3, European legal entity, European or open models in Europe)'
      );
    if (i.europeanOption)
      err(n, 'cannot be both fullyEuropean and europeanOption');
  }
  if (
    i.sourcesVerified !== undefined &&
    !/^\d{4}-\d{2}-\d{2}$/.test(i.sourcesVerified)
  )
    err(n, '"sourcesVerified" must be a YYYY-MM-DD date');
  const HOST_OPTS = ['region', 'selfhost', 'selfhost-partly', 'open-model'];
  if (i.hostOptions !== undefined) {
    if (
      !Array.isArray(i.hostOptions) ||
      !i.hostOptions.every((o) => HOST_OPTS.includes(o))
    )
      err(n, `"hostOptions" values must be from ${HOST_OPTS.join(', ')}`);
    else if (
      i.hostOptions.includes('selfhost') &&
      i.hostOptions.includes('selfhost-partly')
    )
      err(n, 'use either "selfhost" or "selfhost-partly", not both');
  }
  if (i.europeanOption) {
    if (!i.europeanOption.why) err(n, 'europeanOption.why is required');
    if (
      !Array.isArray(i.europeanOption.proofUrls) ||
      !i.europeanOption.proofUrls.every(isUrl)
    )
      err(n, 'europeanOption.proofUrls must be a list of URLs');
  }
  if (!Array.isArray(i.sources)) err(n, '"sources" must be a list');
  else {
    // Principle: every listed item has a source. Warn (not fail) until the
    // few older listings without one have been researched.
    if (i.status === 'listed' && !i.sources.length)
      warn(n, 'listed but has no source yet');
    i.sources.forEach((s) => {
      try {
        new URL(s);
      } catch {
        err(n, `source is not a URL: ${s}`);
      }
    });
  }
  checkQuoteCoverage(i, n);
  checkQuotes(i, n);
}

if (warnings.length)
  console.warn(
    `atlas.json: ${warnings.length} warning(s)\n` +
      warnings.map((w) => '  - ' + w).join('\n')
  );
if (errors.length) {
  console.error(
    `atlas.json: ${errors.length} problem(s)\n` +
      errors.map((e) => '  - ' + e).join('\n')
  );
  process.exit(1);
}
const listed = data.items.filter((i) => i.status === 'listed').length;
console.log(
  `atlas.json OK: ${data.items.length} items (${listed} listed), checked ${data.checked}`
);
