// Reading source pages, politely. Pages disallowed in robots.txt aren't read,
// and a block (401, 403, 429, a bot check) is reported, never worked around.
// Pages that load fine but only show their text with JavaScript are read with
// Chrome on this computer (headless). Chrome is found at the usual macOS/Linux
// paths, or set CHROME_PATH.

import { existsSync, mkdtempSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contains, normalise } from './text.mjs';

export const USER_AGENT = 'Mozilla/5.0 (European AI Atlas quote check)';
const ROBOTS_AGENT_NAME = 'european ai atlas';
const BLOCKED_STATUSES = [401, 403, 429];

// ---- robots.txt ----------------------------------------------------------

/** Allow/Disallow rules for our agent if named, otherwise for "*". */
function parseRobots(robotsText) {
  const groups = [];
  let currentGroup = null;
  for (const rawLine of robotsText.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, '').trim();
    const field = line.match(/^([\w-]+)\s*:\s*(.*)$/);
    if (!field) continue;
    const [, rawKey, value] = field;
    const key = rawKey.toLowerCase();
    if (key === 'user-agent') {
      if (!currentGroup || currentGroup.rules.length) {
        currentGroup = { agents: [], rules: [] };
        groups.push(currentGroup);
      }
      currentGroup.agents.push(value.toLowerCase());
    } else if (currentGroup && (key === 'allow' || key === 'disallow')) {
      currentGroup.rules.push({ allow: key === 'allow', path: value });
    }
  }
  const ourGroup = groups.find((group) =>
    group.agents.some(
      (agent) => agent !== '*' && ROBOTS_AGENT_NAME.includes(agent)
    )
  );
  const everyoneGroup = groups.find((group) => group.agents.includes('*'));
  return (ourGroup || everyoneGroup)?.rules ?? [];
}

const robotsCache = new Map();
/** The robots.txt rules of a site, fetched once per run. */
function robotsRules(origin) {
  if (!robotsCache.has(origin))
    robotsCache.set(
      origin,
      fetch(`${origin}/robots.txt`, {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(15000),
      })
        .then((response) => (response.ok ? response.text() : ''))
        .catch(() => '')
        .then(parseRobots)
    );
  return robotsCache.get(origin);
}

/** A robots.txt path like "/private/*.pdf$" as a regex. */
const robotsPathPattern = (path) =>
  new RegExp(
    '^' +
      path
        .replace(/[.+?^{}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
        .replace(/\\\$$/, '$')
  );

/** False if robots.txt asks scripts not to read this page. */
async function robotsAllow(url) {
  const { origin, pathname, search } = new URL(url);
  const path = pathname + search;
  // The longest matching rule wins; on a tie, Allow wins.
  let winningRule = null;
  for (const rule of await robotsRules(origin)) {
    if (!rule.path) continue; // "Disallow:" with nothing means allow all
    const isLonger = !winningRule || rule.path.length > winningRule.path.length;
    const winsTie =
      winningRule && rule.path.length === winningRule.path.length && rule.allow;
    if (robotsPathPattern(rule.path).test(path) && (isLonger || winsTie))
      winningRule = rule;
  }
  return !winningRule || winningRule.allow;
}

// ---- Chrome --------------------------------------------------------------

export const CHROME = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].find((path) => path && existsSync(path));

/** Cloudflare and similar "are you human?" pages: a block, not the page. */
export const BOT_WALL =
  /<title>\s*(just a moment|attention required|access denied|verifying you are human)/i;

/** The page's HTML after its JavaScript has run, or null. */
export function render(url) {
  if (!CHROME) return Promise.resolve(null);
  const profileDirectory = mkdtempSync(join(tmpdir(), 'atlas-chrome-'));
  return new Promise((resolve) =>
    execFile(
      CHROME,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        `--user-data-dir=${profileDirectory}`,
        '--virtual-time-budget=15000',
        '--dump-dom',
        url,
      ],
      { timeout: 60000, maxBuffer: 50 * 1024 * 1024 },
      (error, html) => resolve(error || !html ? null : html)
    )
  );
}

// ---- Fetching ------------------------------------------------------------

/** Fetches a page that robots.txt allows: { html, text } or { error, blockedBySite }. */
async function download(url) {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok)
      return {
        error: `HTTP ${response.status}`,
        blockedBySite: BLOCKED_STATUSES.includes(response.status),
      };
    const html = await response.text();
    return { html, text: normalise(html) };
  } catch (error) {
    return { error: error.name };
  }
}

const fetchedPages = new Map();
/** The page as fetched, once per run: { html, text } or { error, blockedBySite }. */
function fetchPage(url) {
  if (!fetchedPages.has(url))
    fetchedPages.set(
      url,
      robotsAllow(url).then((allowed) =>
        allowed
          ? download(url)
          : {
              error: 'robots.txt asks scripts not to read this page',
              blockedBySite: true,
            }
      )
    );
  return fetchedPages.get(url);
}

const renderedPages = new Map();
/** The page read by Chrome, once per run: { html, text, browser } or { error }, or null. */
function renderPage(url) {
  if (!renderedPages.has(url))
    renderedPages.set(
      url,
      render(url).then((html) => {
        if (!html) return null;
        if (BOT_WALL.test(html))
          return { error: 'a bot check stopped Chrome too' };
        return { html, text: normalise(html), browser: true };
      })
    );
  return renderedPages.get(url);
}

/**
 * The page to look for a quote in: { html, text, browser? } or { error }.
 * Chrome is only used when the page loaded but the quote isn't in its HTML
 * (it may appear after JavaScript runs), never to get past a block.
 */
export async function pageFor(url, quote) {
  const page = await fetchPage(url);
  if (page.error)
    return page.blockedBySite
      ? {
          error: `${page.error}: the site doesn't allow scripts here, check it in your own browser`,
        }
      : page;
  if (contains(page.text, quote)) return page;

  const chromePage = await renderPage(url);
  if (chromePage?.text) return chromePage; // with or without the quote: Chrome read the page
  if (CHROME)
    // Chrome couldn't load it (network hiccup?): unknown, not missing.
    return {
      error:
        "the quote isn't in the page's HTML and Chrome failed to load it; try again",
    };
  if (page.text.length < 3000)
    // Almost empty page, probably built with JavaScript: can't tell here.
    return {
      error: 'the page needs JavaScript; run the check locally with Chrome',
    };
  return page;
}
