// Copies of source pages in the Internet Archive (web.archive.org), so the
// proof survives if a company changes its page. Gently: one copy per page, an
// existing copy is reused when it already has the quotes, at most one new copy
// per page a month, at most 10 saves per run. With a free archive.org account,
// set IA_ACCESS_KEY and IA_SECRET_KEY for higher limits.

import { createHash } from 'node:crypto';
import { contains, normalise } from './text.mjs';
import { BOT_WALL, USER_AGENT, render } from './pages.mjs';

const MAX_SAVES_PER_RUN = 10;
const PAUSE_BETWEEN_SAVES = 8000;
const ONE_MONTH = 30 * 24 * 3600 * 1000;
const ARCHIVE_AUTHORIZATION =
  process.env.IA_ACCESS_KEY && process.env.IA_SECRET_KEY
    ? `LOW ${process.env.IA_ACCESS_KEY}:${process.env.IA_SECRET_KEY}`
    : null;

// Archive timestamps look like 20261204153000 (yyyymmddhhmmss).

/** Fingerprint of a quote's text, so a changed quote gets a new copy. */
const fingerprint = (text) =>
  createHash('sha1').update(text).digest('hex').slice(0, 10);
const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));
const timestampDate = (timestamp) =>
  `${timestamp.slice(0, 4)}-${timestamp.slice(4, 6)}-${timestamp.slice(6, 8)}`;
const timestampTime = (timestamp) =>
  Date.parse(
    `${timestampDate(timestamp)}T${timestamp.slice(8, 10)}:${timestamp.slice(10, 12)}:00Z`
  );
const copyUrl = (timestamp, url) =>
  `https://web.archive.org/web/${timestamp}/${url}`;

/** Timestamp of the newest copy in the archive, or null. */
async function newestCopy(url) {
  try {
    const response = await fetch(
      'https://archive.org/wayback/available?url=' + encodeURIComponent(url),
      { signal: AbortSignal.timeout(30000) }
    );
    const snapshot = (await response.json()).archived_snapshots?.closest;
    return snapshot?.available ? snapshot.timestamp : null;
  } catch {
    return null;
  }
}

/** The text of a copy as the archive stored it, normalised, or null. */
async function copyText(timestamp, url) {
  try {
    const response = await fetch(
      `https://web.archive.org/web/${timestamp}id_/${url}`,
      { signal: AbortSignal.timeout(45000) }
    );
    return response.ok ? normalise(await response.text()) : null;
  } catch {
    return null;
  }
}

/** Which quotes the copy contains: text -> true / false, or null if unreadable. */
async function copyHas(timestamp, url, quoteTexts, builtByJavaScript) {
  let text = await copyText(timestamp, url);
  const hasAll = (pageText) =>
    quoteTexts.every((quoteText) => contains(pageText, quoteText));
  // Pages built by JavaScript: let Chrome replay the copy.
  if (builtByJavaScript && (!text || !hasAll(text))) {
    const html = await render(copyUrl(timestamp, url));
    if (html && !BOT_WALL.test(html)) text = normalise(html);
  }
  if (!text) return null;
  return new Map(
    quoteTexts.map((quoteText) => [quoteText, contains(text, quoteText)])
  );
}

/** Save Page Now with an account: starts a job and waits for it. */
async function saveWithAccount(url) {
  const response = await fetch('https://web.archive.org/save', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: ARCHIVE_AUTHORIZATION,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ url }),
    signal: AbortSignal.timeout(60000),
  });
  const { job_id: jobId } = await response.json();
  for (let attempt = 0; jobId && attempt < 24; attempt++) {
    await sleep(5000);
    const job = await (
      await fetch(`https://web.archive.org/save/status/${jobId}`, {
        headers: {
          Accept: 'application/json',
          Authorization: ARCHIVE_AUTHORIZATION,
        },
      })
    ).json();
    if (job.status === 'success') return job.timestamp;
    if (job.status === 'error') return null;
  }
  return null;
}

/** Save Page Now without an account: one request, the copy's URL comes back. */
async function saveAnonymously(url) {
  const response = await fetch(`https://web.archive.org/save/${url}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(120000),
  });
  const savedAt = response.headers.get('content-location') || response.url;
  return savedAt.match(/\/web\/(\d{14})/)?.[1] ?? null;
}

/** Asks the archive to save the page now. Returns the copy's timestamp. */
async function saveCopy(url) {
  try {
    return ARCHIVE_AUTHORIZATION
      ? await saveWithAccount(url)
      : await saveAnonymously(url);
  } catch {
    return null;
  }
}

/** Saves the copy on each quote it contains (or on all, if unreadable). */
function attach(quotes, timestamp, foundInCopy) {
  for (const quote of quotes)
    if (foundInCopy === null || foundInCopy.get(quote.text))
      quote.archive = {
        url: copyUrl(timestamp, quote.url),
        date: timestampDate(timestamp),
        of: fingerprint(quote.text),
        ...(foundInCopy === null ? { verified: false } : {}),
      };
}

/** Quotes found on their live page without a copy of their text, by page. */
function quotesNeedingACopy(quotes) {
  const byPage = new Map();
  for (const quote of quotes)
    if (
      quote.url &&
      quote.found === true &&
      quote.archive?.of !== fingerprint(quote.text)
    )
      byPage.set(quote.url, [...(byPage.get(quote.url) || []), quote]);
  return byPage;
}

/**
 * Gives every quote found on its live page a copy in the archive.
 * `quotes`: the quotes to consider; `builtByJavaScript`: URLs read with Chrome.
 */
export async function archiveQuotes(quotes, builtByJavaScript) {
  const pages = quotesNeedingACopy(quotes);
  if (pages.size) console.log(`\nArchive: ${pages.size} page(s) need a copy`);

  let saves = 0;
  for (const [url, pageQuotes] of pages) {
    const quoteTexts = pageQuotes.map((quote) => quote.text);
    const needsChrome = builtByJavaScript.has(url);

    // 1. Reuse the newest copy if it already has the quotes.
    let timestamp = await newestCopy(url);
    let foundInCopy = timestamp
      ? await copyHas(timestamp, url, quoteTexts, needsChrome)
      : null;
    if (
      timestamp &&
      foundInCopy &&
      quoteTexts.every((quoteText) => foundInCopy.get(quoteText))
    ) {
      attach(pageQuotes, timestamp, foundInCopy);
      console.log(
        `⧉  ${url} · existing copy from ${timestampDate(timestamp)} has the quotes`
      );
      continue;
    }

    // 2. At most one new copy per page a month, and a few per run.
    if (timestamp && Date.now() - timestampTime(timestamp) < ONE_MONTH) {
      if (foundInCopy) attach(pageQuotes, timestamp, foundInCopy);
      const nextAllowed = new Date(timestampTime(timestamp) + ONE_MONTH)
        .toISOString()
        .slice(0, 10);
      console.log(
        `◷  ${url} · copied ${timestampDate(timestamp)} without (all) the quotes; a new copy after ${nextAllowed}`
      );
      continue;
    }
    if (saves >= MAX_SAVES_PER_RUN) {
      console.log(`◷  ${url} · save limit for this run reached; next run`);
      continue;
    }

    // 3. Save a new copy and confirm the quotes are in it.
    if (saves++) await sleep(PAUSE_BETWEEN_SAVES);
    timestamp = await saveCopy(url);
    if (!timestamp) {
      console.log(
        `✗  ${url} · the archive couldn't save it (blocked or busy); next run`
      );
      continue;
    }
    foundInCopy = await copyHas(timestamp, url, quoteTexts, needsChrome);
    attach(pageQuotes, timestamp, foundInCopy);
    const inCopy = quoteTexts.filter((quoteText) =>
      foundInCopy?.get(quoteText)
    ).length;
    console.log(
      foundInCopy === null
        ? `⧉  ${url} · saved ${timestampDate(timestamp)} (couldn't confirm the quotes in the copy)`
        : `⧉  ${url} · saved ${timestampDate(timestamp)}, ${inCopy} of ${quoteTexts.length} quotes in the copy`
    );
  }
}
