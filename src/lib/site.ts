import 'server-only';
import { AIL, Item, SOV, US, isFullyEU, isUnk, slug } from './atlas';
import { atlas } from './atlas-data';

// The one public address of the site. Fixed (not taken from the request) so
// search engines and AI crawlers always see the same canonical URL.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aiatlas.eu'
).replace(/\/$/, '');

export const SITE_NAME = 'European AI Atlas';
export const SITE_DESCRIPTION =
  'European AI services, where each company is based and where your data actually lives. Mostly from each company’s own documents, with sources.';
export const REPO = 'https://github.com/northwindlabs/ai-atlas';

export const listed = atlas.items.filter((i) => i.status === 'listed');

export const anchor = (i: Item) => `${SITE_URL}/#s-${slug(i.name)}`;

const regions = new Intl.DisplayNames(['en'], { type: 'region' });

/** "🇩🇪" -> "Germany", so the text reads well for crawlers and AI models. */
export const countryName = (flag?: string | null) => {
  const code = [...(flag || '')]
    .map((c) => c.codePointAt(0)! - 0x1f1e6)
    .filter((n) => n >= 0 && n < 26)
    .map((n) => String.fromCharCode(65 + n))
    .join('');
  if (code.length !== 2) return null;
  return code === 'EU' ? 'the EU' : regions.of(code) || null;
};

const legalText = (i: Item) => {
  if (i.legal === US) return 'US legal entity';
  const c = !isUnk(i.legal) && countryName(i.legal);
  return c ? `legal entity in ${c}` : 'legal entity not checked';
};

const sentence = (t: string) =>
  /[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`;

/** One plain-text line of facts per service, for llms.txt and structured data. */
export function facts(i: Item) {
  const hq = countryName(i.hq);
  const ai = (AIL[i.ai?.c] || AIL.unk)[0];
  const parts = [
    isFullyEU(i) ? 'Fully European' : null,
    i.sov != null ? `Hosting: ${SOV[i.sov].t}` : null,
    i.location && !isUnk(i.location) ? `Data location: ${i.location}` : null,
    `Company: ${i.company || i.name}${hq ? `, based in ${hq}` : ''}, ${legalText(i)}`,
    `AI: ${ai}${i.ai?.t && i.ai.t !== 'Not named' ? ` (${i.ai.t})` : ''}`,
  ];
  return parts.filter(Boolean).join('. ') + '.';
}

/** The service description followed by its facts, as full sentences. */
export const summary = (i: Item) => `${sentence(i.desc)} ${facts(i)}`;
