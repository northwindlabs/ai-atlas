import { checkedLabel } from '../lib/atlas';
import { atlas } from '../lib/atlas-data';
import {
  REPO,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  anchor,
  summary,
} from '../lib/site';
import Explorer from '../components/atlas/Explorer';
import { SiteFooter, SiteHeader } from '../components/atlas/SiteChrome';
import { Meter } from '../components/atlas/Pills';
import NewsletterSubscription from '../components/NewsletterSubscription';
import { BackToTopButton } from '../components/BackToTopButton';

// The public data file only holds listed services. Research notes live in the
// gitignored data-internal/ folder and are never part of the site.
const items = atlas.items.filter((i) => i.status === 'listed');
const listedCount = atlas.items.filter((i) => i.status === 'listed').length;
const countries = new Set(
  atlas.items.filter((i) => i.status === 'listed').map((i) => i.country)
).size;

// Structured data for search engines and AI crawlers: the site, the dataset
// and every listed service. Rendered on the server, so no JavaScript is needed.
function StructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/atlas-mark.svg`,
        description: SITE_DESCRIPTION,
        email: 'contact@aiatlas.eu',
        founder: { '@type': 'Person', name: 'Elin Fritiofsson' },
        sameAs: [REPO],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Dataset',
        '@id': `${SITE_URL}/#dataset`,
        name: SITE_NAME,
        description: `${SITE_DESCRIPTION} Covers ${items.length} AI services: company and legal entity, hosting provider and location, and AI model provider, with sources.`,
        url: `${SITE_URL}/`,
        license: 'https://opensource.org/licenses/MIT',
        isAccessibleForFree: true,
        dateModified: atlas.checked,
        keywords: [
          'European AI',
          'AI tools',
          'data sovereignty',
          'GDPR',
          'EU hosting',
          'AI alternatives',
        ],
        creator: { '@id': `${SITE_URL}/#organization` },
        distribution: [
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_URL}/atlas.json`,
          },
        ],
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#services`,
        name: 'European AI services',
        numberOfItems: items.length,
        itemListElement: items.map((i, n) => ({
          '@type': 'ListItem',
          position: n + 1,
          url: anchor(i),
          item: {
            '@type': 'Service',
            name: i.name,
            url: i.link,
            description: summary(i),
            category: i.cats.map((c) => atlas.categories[c] || c),
            provider: { '@type': 'Organization', name: i.company || i.name },
          },
        })),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // Escape "<" so service text can never close the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}

function Contours() {
  // Topographic lines: the same outline at several scales.
  const d =
    'M120 20c48-6 92 18 104 58 10 34-8 60-2 90 6 34-22 62-62 66-40 4-60-20-96-18C26 218 0 190 6 152 12 116-6 92 14 62 34 32 72 26 120 20Z';
  return (
    <svg className="contours" viewBox="-40 -40 320 320" aria-hidden="true">
      {[1, 0.84, 0.68, 0.53, 0.39, 0.26, 0.14].map((s) => (
        <path
          key={s}
          d={d}
          transform={`translate(${120 - 120 * s} ${130 - 130 * s}) scale(${s})`}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <circle cx="126" cy="128" r="5" className="pin" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="atlas">
      <StructuredData />
      <SiteHeader />

      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <p className="eyebrow">
              <span>Field guide</span>
              <span>№ {listedCount} services</span>
              <span>{countries} countries</span>
              <span>Checked {checkedLabel(atlas.checked)}</span>
            </p>
            <h1>
              European AI, and where your data{' '}
              <span className="mark">actually</span> lives.
            </h1>
            <p className="lede">
              Where the company is based, where your data is stored, and which
              AI models it uses. Mostly from each company&apos;s own documents,
              with links, and marked when we haven&apos;t found the information
              yet.
            </p>
            <div className="hero-cta">
              <a className="btn pri lg" href="#explore">
                Explore the Atlas
              </a>
              <a
                className="btn lg"
                href={`${REPO}/issues/new?template=suggest-service.yml`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Suggest a service
              </a>
            </div>
          </div>
          <Contours />
        </div>
      </section>

      <main className="wrap main">
        <BackToTopButton />
        <Explorer
          items={items}
          categories={atlas.categories}
          checked={checkedLabel(atlas.checked)}
        />

        <NewsletterSubscription />

        <section className="method" id="method" aria-label="How we check">
          <div>
            <p className="kicker">01</p>
            <h2>Data sovereignty score</h2>
            <ul className="scale stacked">
              {([3, 2, 1, 0] as const).map((n) => (
                <li key={n}>
                  <Meter n={n} />
                  <span>{SOV_TEXT[n]}</span>
                </li>
              ))}
            </ul>
            <h3 className="subhead">Extra tags</h3>
            <p>
              These can appear next to any level. The score always follows the
              least European provider.
            </p>
            <ul className="scale stacked">
              <li>
                <span className="pill">Multiple providers</span>
                <span>
                  Data is spread across several hosting companies, for example
                  Google Cloud in Finland and OVHcloud in France. Open the card
                  to see which.
                </span>
              </li>
              <li>
                <span className="pill warn">Some US processing</span>
                <span>
                  Part of the data, or some features, can be processed in the
                  US. Open the card to see which.
                </span>
              </li>
              <li>
                <span className="pill opt">Choose region</span>
                <span>
                  You can pick where your data is hosted, for example EU or US.
                  The level above shows the default setup.
                </span>
              </li>
              <li>
                <span className="pill opt">Self-host option</span>
                <span>
                  The whole service can run on your own servers.{' '}
                  <b>Partly self-hostable</b> means only some parts can, such as
                  on-device voice.
                </span>
              </li>
              <li>
                <span className="pill opt">Open model to run yourself</span>
                <span>
                  The company&apos;s model is openly available to download and
                  run, but its hosted service isn&apos;t.
                </span>
              </li>
            </ul>
          </div>
          <div>
            <p className="kicker">02</p>
            <h2>How we check</h2>
            <p>
              We start with each company&apos;s privacy policy, data processing
              agreement, subprocessor list and trust pages, and fill gaps from
              its website, blog posts, press releases or news coverage. Every
              fact links to its source with the date we checked, and the
              evidence level shows how strong it is. We don&apos;t guess from
              where a website&apos;s images load or which CDN it uses.
            </p>
            <p>
              <b>Fully European</b> means three things: European-owned servers
              in Europe, a European legal entity, and AI that runs in Europe
              (the company&apos;s own model, a European provider&apos;s, an open
              model hosted in Europe, or one on your own servers). An open model
              runs on the host&apos;s servers, so prompts never reach the
              company that made it. If an AI provider isn&apos;t named, there is
              no badge. Open a card to see what it covers and the sources behind
              each part.
            </p>
            <p>
              <b>European option</b> means a fully European setup exists, for
              example self-hosting or choosing an EU region, but it isn&apos;t
              the default or the only way the service runs.
            </p>
            <p>
              Many European services run on someone else&apos;s servers. A card
              names those providers with both their home country and where your
              data is processed: &ldquo;Microsoft Azure (US company; processed
              in the EU)&rdquo; means the service uses servers in Europe run by
              a US company. Terms change, so we re-check regularly: the date of
              the last check is at the top of the page and on each quote.
            </p>
          </div>
          <div>
            <p className="kicker">03</p>
            <h2>Where the evidence comes from</h2>
            <ul className="scale">
              <li>
                <span className="evdot" style={{ background: 'var(--s3)' }} />
                <span>
                  <b>Policy or agreement.</b> Stated in a privacy policy, DPA,
                  subprocessor list or trust page.
                </span>
              </li>
              <li>
                <span className="evdot" style={{ background: 'var(--s2)' }} />
                <span>
                  <b>Company website or other sources.</b> Stated on a product
                  page, in a blog post or press release, or in a news article.
                  Weaker, because it isn&apos;t contractual.
                </span>
              </li>
              <li>
                <span className="evdot" style={{ background: 'var(--s0)' }} />
                <span>
                  <b>Not found yet.</b> We couldn&apos;t find it in the
                  company&apos;s public pages yet. Companies can send us a
                  correction.
                </span>
              </li>
            </ul>
            <p>
              Work at one of these companies? Send your subprocessor list or DPA
              to <a href="mailto:contact@aiatlas.eu">contact@aiatlas.eu</a> and
              we&apos;ll update the card.
            </p>
          </div>
          {/* For people choosing tools, not for the companies listed: the Atlas stays a fair comparison. */}
          <div id="work-with-me">
            <p className="kicker">04</p>
            <h2>Work with me</h2>
            <p>
              Choosing AI tools for your organisation? I can help you find out
              where a service really hosts your data, which company you sign
              with, which AI models process your prompts, and which European
              alternatives fit. I also build AI features: search, document
              extraction, evaluation and backends.
            </p>
            <p>
              Get in touch:{' '}
              <a href="mailto:contact@aiatlas.eu">contact@aiatlas.eu</a> ·{' '}
              <a
                href="https://www.linkedin.com/in/elinfritiofsson"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </p>
            <p>
              Scores and facts can&apos;t be bought. I run one listed service
              myself, Pluggdax, and it&apos;s rated by the same standards as
              every other service.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

const SOV_TEXT: Record<3 | 2 | 1 | 0, string> = {
  3: "Data in Europe on the company's own or European-owned servers, or self-hosted.",
  2: 'Data stored in Europe, but at least one hosting or AI provider is US-owned (e.g. AWS, Azure, Google Cloud), or some processing happens in the US.',
  1: 'Data stored outside Europe by default (in the US or worldwide).',
  0: "We couldn't confirm where the data is hosted, or who runs the servers, yet.",
};
