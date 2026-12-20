// Types, labels and derived rules for the European AI Atlas.
// The data model and rules are described in CONTRIBUTING.md.
// Client-safe: no data import here. The JSON is read on the server in
// atlas-data.ts so unlisted items never reach the browser bundle.

export type Sov = 0 | 1 | 2 | 3 | null;
export type AiChoice = 'eu' | 'open' | 'mixed' | 'us' | 'choice' | 'unk';
export type Evidence = 'policy' | 'website' | 'none';
export type Status = 'listed' | 'proposed' | 'drop' | 'watch' | 'rejected';

export interface Item {
  name: string;
  desc: string;
  about?: string;
  link: string;
  newLink?: string;
  cats: string[];
  country: string;
  hq: string | null;
  legal: string | null;
  parent: string | null;
  company?: string;
  labels: string[];
  sov: Sov;
  provider: string | null;
  providerCountry: string | null;
  providerSplit?: { eu: string; us: string };
  location: string | null;
  ai: { c: AiChoice; t: string };
  selfHost: string | null;
  evidence: Evidence;
  /** Internal only: lives in data-internal/, never in the public file. */
  readIssue?: string;
  /** Internal only: lives in data-internal/, never in the public file. */
  note?: string | null;
  sources: string[];
  specs?: [string, string][];
  status: Status;
  /** Internal only: lives in data-internal/, never in the public file. */
  change?: { action: string; confidence?: string; reason?: string } | null;
  /** Curated: checked Fully European, with proof links and what it covers. */
  fullyEuropean?: {
    legalEntityProof: string;
    hostingProof: string;
    scope: string;
    checked: string;
  };
  /** What you can change about hosting; the hosting level describes the default. */
  hostOptions?: HostOption[];
  /** Which regions you can choose, e.g. "EU or US". */
  regionChoice?: string;
  /** Date the Atlas re-read every source link and confirmed the card against it. */
  sourcesVerified?: string;
  /** Curated: a European setup exists, but isn't the default or only option. */
  europeanOption?: { why: string; proofUrls: string[]; checked: string };
  /** Exact sentences from the sources, each backing one fact on the card. */
  quotes?: Quote[];
}

/** Which fact on the card a quote backs. */
export type QuoteFor = 'company' | 'hosting' | 'region' | 'ai' | 'other';

export interface Quote {
  /** One of the item's sources. Absent for a statement confirmed in writing. */
  url?: string;
  /**
   * Copied word for word from that page; " · " joins table cells. For a statement given by the
   * company: our sentence, which the company approved in writing.
   */
  text: string;
  for: QuoteFor;
  /**
   * Only set by the Atlas editor, never by a script or bot: the date the
   * company confirmed this in writing (the email is kept privately). Used
   * when the fact isn't on the company's public pages.
   */
  confirmed?: string;
  /**
   * Where to find the quote when it's hidden on load (a pop-up, tab or
   * accordion), since the highlight can't reach hidden text.
   */
  where?: string;
  /**
   * Set by the quote check: the quote is on the page but hidden on load, e.g.
   * "a pop-up", "a collapsed section" or "a tab", so it can't be highlighted.
   */
  hidden?: string;
  /**
   * Set by the quote check: a copy of the source in the Internet Archive that
   * contains the quote (`verified: false` if it couldn't be confirmed). Shown
   * when the quote is gone from the live page.
   */
  archive?: { url: string; date: string; of: string; verified?: boolean };
  /** Shown with a confirmed statement, e.g. a conflict of interest. */
  note?: string;
  /** Set by `npm run check:quotes -- --write`: the last automatic check. */
  checked?: string;
  /**
   * The day a person read this quote against the card's claim and confirmed
   * it, in the Atlas review. Set by the review's apply step.
   */
  reviewed?: string;
  /** true: on the page word for word. false: not found. null: the site blocked the check. */
  found?: boolean | null;
}

export const QUOTE_FOR: Record<QuoteFor, string> = {
  company: 'Company',
  hosting: 'Hosting',
  region: 'Region choice',
  ai: 'AI',
  other: 'Other',
};

/**
 * Link that opens the page scrolled to the quote, highlighted (a text
 * fragment, supported by all major browsers). If the sentence has changed,
 * the page simply opens at the top.
 */
/** Text-fragment encoding: "-" and "," have a meaning there, so escape them. */
const encodeFragment = (text: string) =>
  encodeURIComponent(text).replace(/-/g, '%2D').replace(/,/g, '%2C');

/** The part of the quote the browser should look for. */
function fragmentFor(quote: string): string {
  const cells = quote.split(' · ');
  const words = quote.split(/\s+/);
  // " · " joins table cells: match from the first cell to the last.
  if (cells.length > 1)
    return `${encodeFragment(cells[0])},${encodeFragment(cells[cells.length - 1])}`;
  // Long quotes: from the first words to the last ones.
  if (quote.length > 300)
    return `${encodeFragment(words.slice(0, 5).join(' '))},${encodeFragment(words.slice(-5).join(' '))}`;
  return encodeFragment(quote);
}

// A raw Markdown copy of a docs page (Nebius serves pages as .md too).
const MARKDOWN_PAGE = /\.md(?=$|[?#])/;

/**
 * A quote as readers see it. Quotes from a raw Markdown page keep its marks
 * (`code`, * bullets) so the quote check finds them word for word; on the
 * web page those marks aren't there, so they're left out here.
 */
export function readableQuoteText(
  url: string | undefined,
  text: string
): string {
  if (!url || !MARKDOWN_PAGE.test(url)) return text;
  return text
    .replace(/`/g, '')
    .replace(/\*\*/g, '')
    .replace(/(^|\s)\*\s+/g, '$1')
    .trim();
}

/**
 * The page with the quote highlighted. For a raw Markdown page, the normal
 * web page instead: browsers can't highlight inside a .md file.
 */
export function highlightUrl(url: string, text: string): string {
  const pageUrl = url.replace(MARKDOWN_PAGE, '');
  const separator = pageUrl.includes('#') ? '' : '#';
  return `${pageUrl}${separator}:~:text=${fragmentFor(readableQuoteText(url, text).trim())}`;
}

export interface AtlasData {
  categories: Record<string, string>;
  items: Item[];
  checked: string;
}

export const checkedLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const US = '🇺🇸';

export type HostOption =
  | 'region'
  | 'selfhost'
  | 'selfhost-partly'
  | 'open-model';
export const HOST_OPT: Record<HostOption, [label: string, title: string]> = {
  region: [
    'Choose region',
    'You can pick where your data is hosted, for example EU or US. The hosting level shows the default.',
  ],
  selfhost: [
    'Self-host option',
    'The whole service can run on your own servers.',
  ],
  'selfhost-partly': [
    'Partly self-hostable',
    'Some parts can run on your own servers or devices, not the whole service.',
  ],
  'open-model': [
    'Open model to run yourself',
    "The company's model is openly available to run yourself, but the hosted service isn't.",
  ],
};

export const SOV: Record<0 | 1 | 2 | 3, { t: string; s: string }> = {
  3: {
    t: 'European-owned servers',
    s: "Data in Europe on the company's own or European-owned servers, or self-hosted",
  },
  2: {
    t: 'EU data, US-owned provider involved',
    s: 'Data stored in Europe, but at least one hosting or AI provider is US-owned (e.g. AWS, Azure, Google Cloud), or some processing happens in the US',
  },
  1: {
    t: 'US by default',
    s: 'Data stored outside Europe by default (in the US or worldwide)',
  },
  0: {
    t: 'Hosting not confirmed yet',
    s: "We couldn't confirm where the data is hosted, or who runs the servers, yet",
  },
};

export const AIL: Record<AiChoice, [string, string]> = {
  eu: ['European AI', 'v3'],
  open: ['Open models, hosted in Europe', 'v3'],
  mixed: ['European + US AI', 'v2'],
  us: ['US AI models', 'v1'],
  choice: ['Choose EU or US models', 'v2'],
  unk: ['AI provider not found yet', 'v0'],
};

export const EV: Record<Evidence, [string, string]> = {
  policy: ['Policy or agreement', 'var(--s3)'],
  website: ['Website or other sources', 'var(--s2)'],
  none: ['Nothing found yet', 'var(--s0)'],
};

const LOC: Record<string, string> = {
  se: 'Sweden',
  ch: 'Switzerland',
  de: 'Germany',
  fr: 'France',
  fi: 'Finland',
  ie: 'Ireland',
  eu: 'EU',
  eea: 'EEA',
  us: 'US',
  uk: 'UK',
  apac: 'APAC',
  jp: 'Japan',
  il: 'Israel',
  is: 'Iceland',
  es: 'Spain',
  nl: 'Netherlands',
  'us-default': 'US by default',
};

export const isUnk = (v: string | null | undefined) =>
  v == null || v === '' || /^unknown$/i.test(v) || v === 'unverified';

export const prettyLoc = (v: string) =>
  v.replace(/\b([a-z]{2,4}(?:-default)?)\b/g, (m) => LOC[m] || m);

// Fully European is curated (with proof links) and must also pass the rule:
// European-owned servers, a known non-US legal entity and AI that runs in Europe:
// European models, or open models hosted in Europe (no data goes to the model maker).
export const isFullyEU = (i: Item) =>
  !!i.fullyEuropean &&
  i.sov === 3 &&
  !!i.legal &&
  !isUnk(i.legal) &&
  i.legal !== US &&
  (i.ai?.c === 'eu' || i.ai?.c === 'open');
export const isMixed = (i: Item) => i.providerCountry === 'mixed';
export const isUSproc = (i: Item) =>
  /some us|us\/apac|\+ ?us/i.test(i.location || '');
export const hqFlag = (i: Item) =>
  isUnk(i.hq) ? i.country || '' : i.hq || i.country || '';
export const extraLabels = (i: Item) =>
  [...new Set(i.labels)].filter((l) => l !== 'Fully European');

export const host = (s: string) => {
  try {
    return new URL(s).hostname.replace(/^www\./, '');
  } catch {
    return s;
  }
};

export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const catNames = (
  i: Item,
  categories: Record<string, string>,
  sep = ' · '
) => i.cats.map((c) => categories[c] || c).join(sep);

// ---------------------------------------------------------------------------
// Internal links: provider / AI text that names another Atlas service.

const ALIAS: [string, string[]][] = [
  ['Berget AI', ['Berget AI', 'Berget']],
  ['Scaleway', ['Scaleway']],
  ['ElevenLabs', ['ElevenLabs']],
  ['Mistral AI', ['Mistral AI', 'Mistral Compute', 'Mistral']],
  ['OVHcloud AI Endpoints', ['OVHcloud', 'OVH Cloud', 'OVH']],
  ['IONOS Cloud AI Model Hub', ['IONOS']],
  ['Black Forest Labs', ['Black Forest Labs', 'Blackforest Labs']],
  ['Hugging Face', ['Hugging Face']],
  ['Nebius AI Studio', ['Nebius']],
  ['Infomaniak', ['Infomaniak']],
  ['Speechmatics', ['Speechmatics']],
  ['Deepslate', ['Deepslate']],
  ['Gradium', ['Gradium']],
  ['Aleph Alpha', ['Aleph Alpha']],
  ['DeepL', ['DeepL']],
  ['Synthesia', ['Synthesia']],
  ['Airon', ['Airon']],
];

export function buildLinker(items: Item[]) {
  const names = new Set(items.map((x) => x.name));
  const target = (n: string) =>
    n === 'Infomaniak' ? 'IA tools - Infomaniak' : n;
  const pairs = ALIAS.filter(([n]) => names.has(target(n)))
    .flatMap(([n, as]) => as.map((a) => [a, target(n)] as const))
    .sort((a, b) => b[0].length - a[0].length);
  const amap = Object.fromEntries(pairs) as Record<string, string>;
  const re = pairs.length
    ? new RegExp(
        '\\b(' +
          pairs
            .map(([a]) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('|') +
          ')\\b',
        'g'
      )
    : null;

  /** Splits text into plain strings and {alias, target} link parts. */
  function split(
    text: string,
    self: string
  ): (string | { alias: string; target: string })[] {
    if (!re) return [text];
    const out: (string | { alias: string; target: string })[] = [];
    let last = 0;
    for (const m of text.matchAll(re)) {
      const t = amap[m[0]];
      if (!t || t === self) continue;
      if (m.index! > last) out.push(text.slice(last, m.index));
      // Keep the whole word inside the link, so the arrow comes after it:
      // "Mistral's →", not "Mistral → 's".
      const end = m.index! + m[0].length;
      const tail =
        text.slice(end).match(/^(?:['’]s\b|-[\p{L}\d]+)/u)?.[0] ?? '';
      out.push({ alias: m[0] + tail, target: t });
      last = end + tail.length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }

  function mentions(i: Item): string[] {
    const txt = [i.provider, i.ai?.t, i.providerSplit?.eu, i.providerSplit?.us]
      .filter(Boolean)
      .join(' ');
    const out = new Set<string>();
    for (const part of split(txt, i.name)) {
      if (typeof part === 'string') continue;
      const sameCompany =
        i.company &&
        items.find((x) => x.name === part.target && x.company === i.company);
      if (!sameCompany) out.add(part.target);
    }
    return [...out];
  }

  const usedBy: Record<string, string[]> = {};
  items.forEach((i) => {
    if (i.status === 'drop' || i.status === 'rejected') return;
    mentions(i).forEach((t) => (usedBy[t] = usedBy[t] || []).push(i.name));
  });

  return { split, mentions, usedBy };
}

// ---------------------------------------------------------------------------
// Search: rank results and explain why a service matched.

export interface SearchHit {
  /** 0 = name starts with the query, 1 = name/company, 2 = other text, 3 = uses it as a provider */
  rank: number;
  /** Set when the service only matches because it uses the searched provider. */
  reason?: { term: string; roles: string[] };
}

/** Expands a match to the whole word(s) around it, keeping original casing. */
function matchedTerm(text: string, q: string) {
  const at = text.toLowerCase().indexOf(q);
  let s = at;
  let e = at + q.length;
  while (s > 0 && /[\p{L}\p{N}.-]/u.test(text[s - 1])) s--;
  while (e < text.length && /[\p{L}\p{N}-]/u.test(text[e])) e++;
  return text.slice(s, e).replace(/[.-]+$/, '');
}

export function searchHit(
  i: Item,
  rawQ: string,
  categories: Record<string, string>
): SearchHit | null {
  const q = rawQ.trim().toLowerCase();
  if (!q) return { rank: 0 };
  const has = (v?: string | null) => !!v && v.toLowerCase().includes(q);

  if (i.name.toLowerCase().startsWith(q)) return { rank: 0 };
  if (has(i.name) || has(i.company)) return { rank: 1 };

  const hosting = [i.provider, i.providerSplit?.eu, i.providerSplit?.us].find(
    has
  );
  const ai = has(i.ai?.t) ? i.ai.t : undefined;
  if (hosting || ai) {
    const roles = [hosting && 'hosting', ai && 'AI'].filter(
      Boolean
    ) as string[];
    return {
      rank: 3,
      reason: { term: matchedTerm((hosting || ai)!, q), roles },
    };
  }

  const other = [
    i.desc,
    i.about,
    i.location,
    i.parent,
    i.country,
    i.cats.map((c) => categories[c]).join(' '),
  ];
  return other.some(has) ? { rank: 2 } : null;
}
