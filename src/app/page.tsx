import Image from 'next/image';
import Link from 'next/link';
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
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: 'en',
      },
      {
        '@type': 'Dataset',
        '@id': `${SITE_URL}/#dataset`,
        name: SITE_NAME,
        description: `${SITE_DESCRIPTION} Covers ${items.length} AI services: ownership, legal entity, hosting provider and location, and AI model provider, with sources.`,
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
        creator: { '@type': 'Organization', name: SITE_NAME, url: REPO },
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
      <header className="topbar">
        <div className="wrap topbar-in">
          <Link href="/" className="brand" aria-label="European AI Atlas home">
            <Image src="/atlas-mark.svg" alt="" width={30} height={30} />
            <span>European AI Atlas</span>
          </Link>
          <nav className="topnav" aria-label="Main">
            <a href="#explore">Explore</a>
            <a href="#method">How we check</a>
            <a href="#newsletter">Newsletter</a>
            <a href={REPO} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </nav>
        </div>
      </header>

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
              Who owns each service, whose servers it runs on and whose AI reads
              your text. We publish only what each company states in its own
              documents, link the source, and say plainly when we haven&apos;t
              found it yet.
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
              We read each company&apos;s privacy policy, data processing
              agreement, subprocessor list and trust pages. We only publish what
              those documents state, with a link and the date we checked. We
              don&apos;t guess from where a website&apos;s images load or which
              CDN it uses.
            </p>
            <p>
              <b>Fully European</b> appears only when three things are checked:
              European-owned servers in Europe, a European legal entity found in
              the company&apos;s own documents, and AI that runs in Europe (the
              company&apos;s own model, a European provider&apos;s, an open
              model hosted in Europe, or one on your own servers). An open model
              runs on the host&apos;s servers, so prompts never reach the
              company that made it. If an AI provider isn&apos;t named, there is
              no badge. Each Fully European card links to the proof and says
              what it covers.
            </p>
            <p>
              <b>European option</b> means a fully European setup exists, for
              example self-hosting or choosing an EU region, but it isn&apos;t
              the default or the only way the service runs.
            </p>
            <p>
              For providers we say both things: the company&apos;s home country
              and where your data is processed. &ldquo;ElevenLabs (US company;
              processed in the EU)&rdquo; means a US company running the service
              on servers in Europe. Terms change, so we re-check every few
              months.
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
                  <b>Company website.</b> Stated on a product or marketing page.
                  Weaker, because it isn&apos;t contractual.
                </span>
              </li>
              <li>
                <span className="evdot" style={{ background: 'var(--s0)' }} />
                <span>
                  <b>Not found yet.</b> We couldn&apos;t find it in the
                  company&apos;s public pages, or the page needs a browser to
                  read. Companies can send us a correction.
                </span>
              </li>
            </ul>
            <p>
              Work at one of these companies? Send your subprocessor list or DPA
              to <a href="mailto:contact@aiatlas.eu">contact@aiatlas.eu</a> and
              we&apos;ll update the card.
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-in">
          <div>
            <p className="brand">
              <Image src="/atlas-mark.svg" alt="" width={26} height={26} />
              <span>European AI Atlas</span>
            </p>
            <p className="muted">
              An open map of European AI. MIT licensed, contributions welcome.
            </p>
          </div>
          <div className="footer-links">
            <a href={REPO} target="_blank" rel="noopener noreferrer">
              Contribute on GitHub
            </a>
            <a href="mailto:contact@aiatlas.eu">contact@aiatlas.eu</a>
            <Link href="/privacy">Privacy</Link>
          </div>
        </div>
        <div className="wrap footer-base">
          <span>© {new Date().getFullYear()} AI Atlas</span>
          <span>
            Maintained by{' '}
            <a
              href="https://www.linkedin.com/in/elinfritiofsson"
              target="_blank"
              rel="noopener noreferrer"
            >
              Elin Fritiofsson
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}

const SOV_TEXT: Record<3 | 2 | 1 | 0, string> = {
  3: "Data in Europe on the company's own or European-owned servers, or self-hosted.",
  2: 'Data stored in Europe, but at least one hosting or AI provider is US-owned (e.g. AWS, Azure, Google Cloud), or some processing happens in the US.',
  1: 'Data stored in the US unless you pay for something else.',
  0: "We couldn't find where the data is hosted in the company's own documents yet.",
};
