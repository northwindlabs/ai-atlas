'use client';

import { useState } from 'react';
import {
  EV,
  Item,
  Quote,
  QuoteFor,
  highlightUrl,
  host,
  isFullyEU,
  isUnk,
  prettyLoc,
  readableQuoteText,
} from '../../lib/atlas';
import { LinkedText, XLink, useAtlas } from './AtlasContext';
import { track } from '../../lib/track';

function Val({ v, unk = 'Not found yet' }: { v: string | null; unk?: string }) {
  if (isUnk(v))
    return (
      <span className="unk">{v === 'unverified' ? 'Not verified' : unk}</span>
    );
  return <>{v}</>;
}

/**
 * The sources no quote shows yet. A card with quotes already links each of
 * their pages next to the fact, so those aren't listed twice. The pages a
 * Fully European card was checked against are listed here too, once.
 */
function sourcesWithoutQuotes(item: Item) {
  const quotedPages = new Set((item.quotes || []).map((quote) => quote.url));
  const fullyEuropeanPages = item.fullyEuropean
    ? [item.fullyEuropean.legalEntityProof, item.fullyEuropean.hostingProof]
    : [];
  const allSources = [...new Set([...item.sources, ...fullyEuropeanPages])];
  return allSources.filter((source) => source && !quotedPages.has(source));
}

/** "Sources" on a card without quotes; "Other sources" when quotes show some of them. */
function otherSourcesHeading(item: Item) {
  return item.quotes?.length ? 'Other sources' : 'Sources';
}

function sourceLabel(s: string) {
  try {
    const u = new URL(s);
    const p = u.pathname.length > 1 ? u.pathname.replace(/\/$/, '') : '';
    return host(s) + p;
  } catch {
    return s;
  }
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

/** "Show source ▾", "Show 3 sources ▾" or "Hide ▴": says there is something to open. */
function proofButtonLabel(isOpen: boolean, quoteCount: number) {
  if (isOpen) return 'Hide ▴';
  if (quoteCount > 1) return `Show ${quoteCount} sources ▾`;
  return 'Show source ▾';
}

/** The exact sentences behind one fact, opened from a small button next to it. */
function Proof({
  quotes,
  name,
  need = false,
}: {
  quotes: Quote[];
  name: string;
  /** Show "quote needed" when nothing backs this fact yet. */
  need?: boolean;
}) {
  const [open, setOpen] = useState(false);
  if (!quotes.length)
    return need ? (
      <>
        {' '}
        <span
          className="qneed"
          title="No exact sentence from a source backs this fact yet"
        >
          quote needed
        </span>
      </>
    ) : null;
  const anyMissing = quotes.some((quote) => quote.found === false);
  return (
    <>
      {' '}
      <button
        type="button"
        className={`qbtn${anyMissing ? ' warn' : ''}`}
        aria-expanded={open}
        onClick={() => {
          if (!open) track(`quote/${name}`);
          setOpen(!open);
        }}
      >
        {anyMissing ? '⚠ ' : ''}
        {proofButtonLabel(open, quotes.length)}
      </button>
      {open && (
        <ul className="quotes">
          {quotes.map((quote) => (
            <li
              key={quote.text}
              className={quote.found === false ? 'warn' : ''}
            >
              {/* Statements given by the company are our wording, approved by
                  them, so they get no quotation marks. */}
              {quote.url ? (
                <q>{readableQuoteText(quote.url, quote.text)}</q>
              ) : (
                <p className="qtext">{quote.text}</p>
              )}
              {quote.url ? (
                <a
                  href={highlightUrl(quote.url, quote.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track(`source/${name}`)}
                >
                  {quote.hidden ? 'Open' : 'Show on'} {host(quote.url)} ↗
                </a>
              ) : null}
              {quote.url && quote.hidden && (
                <small className="qstat">
                  {quote.hidden === 'loaded later'
                    ? 'The page builds this part after it opens'
                    : quote.hidden === 'hidden content'
                      ? 'Not visible when the page opens'
                      : `It's in ${quote.hidden} on the page`}
                  , so it can&apos;t be highlighted.
                  {quote.where ? ` To find it: ${quote.where}.` : ''}
                </small>
              )}
              {quote.url && !quote.hidden && quote.where && (
                <small className="qstat">On the page: {quote.where}</small>
              )}
              {!quote.url && quote.confirmed && (
                <small className="qstat">
                  ✉ Given by the company directly to the European AI Atlas, in
                  writing{quote.note ? ` (${quote.note})` : ''} ·{' '}
                  {formatDate(quote.confirmed)}. Its public pages say this only
                  in general terms.
                </small>
              )}
              {quote.checked && quote.found === true && (
                <small className="qstat">
                  ✓ Word for word on the page · {formatDate(quote.checked)}
                  {quote.reviewed &&
                    ` · reviewed by hand ${formatDate(quote.reviewed)}`}
                </small>
              )}
              {quote.reviewed && !(quote.checked && quote.found === true) && (
                <small className="qstat">
                  ✓ Reviewed by hand · {formatDate(quote.reviewed)}
                </small>
              )}
              {quote.checked && quote.found === false && (
                <small className="qstat warn">
                  ⚠ We couldn&apos;t find this sentence on the page on{' '}
                  {formatDate(quote.checked)}. The page may have changed, so
                  this fact needs re-checking.
                  {quote.archive && (
                    <>
                      {' '}
                      <a
                        href={quote.archive.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        See the archived copy from{' '}
                        {formatDate(quote.archive.date)} ↗
                      </a>
                    </>
                  )}
                </small>
              )}
              {quote.checked && quote.found === null && (
                <small className="qstat">
                  Not checked automatically: the site blocks automated checks.
                  {quote.archive && (
                    <>
                      {' '}
                      <a
                        href={quote.archive.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Archived copy from {formatDate(quote.archive.date)} ↗
                      </a>
                    </>
                  )}
                </small>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function ServiceDetails({ i }: { i: Item }) {
  const { items, categories, checked, linker, showPreview } = useAtlas();
  const [corr, setCorr] = useState(false);
  const quotesFor = (fact: QuoteFor) =>
    (i.quotes || []).filter((quote) => quote.for === fact);
  // Only cards that have started getting quotes show what's still missing.
  const hasQuotes = (i.quotes?.length ?? 0) > 0;
  const ev = EV[i.evidence] || EV.none;
  const siblings = i.company
    ? items.filter((x) => x !== i && x.company === i.company)
    : [];
  const usedBy = linker.usedBy[i.name] || [];
  const hasLinks = linker.mentions(i).length > 0;

  const correctionUrl =
    'https://github.com/northwindlabs/ai-atlas/issues/new?title=' +
    encodeURIComponent(`Correction: ${i.name}`) +
    '&body=' +
    encodeURIComponent(
      `What should change on the ${i.name} card?\n\nSource (privacy policy, DPA, subprocessor list…):\n`
    );

  return (
    <div className="body">
      {i.about && (
        <div className="sec">
          <h4>What it does</h4>
          <p className="about">
            {i.about}
            <Proof quotes={quotesFor('other')} name={i.name} />
          </p>
        </div>
      )}

      {isFullyEU(i) && i.fullyEuropean && (
        <div className="sec">
          <h4>Fully European</h4>
          <p className="about">
            {/* Its pages are with the quotes below, or in Sources. */}
            Covers: {i.fullyEuropean.scope}.
          </p>
        </div>
      )}

      {!isFullyEU(i) && i.europeanOption && (
        <div className="sec">
          <h4>European option</h4>
          <p className="about">
            {i.europeanOption.why}{' '}
            {i.europeanOption.proofUrls.map((u, k) => (
              <span key={u}>
                {k > 0 && ' · '}
                <a href={u} target="_blank" rel="noopener noreferrer">
                  {host(u)}
                </a>
              </span>
            ))}
          </p>
        </div>
      )}

      <div className="sec">
        <h4>Company</h4>
        <dl>
          <dt>Headquarters</dt>
          <dd>
            <Val v={i.hq} />
          </dd>
          <dt>Legal entity</dt>
          <dd>
            {i.legal ? (
              <Val v={i.legal} />
            ) : (
              <span className="unk">Not checked yet</span>
            )}
            {!i.parent && (
              <Proof
                quotes={quotesFor('company')}
                name={i.name}
                need={hasQuotes && !isUnk(i.legal)}
              />
            )}
          </dd>
          {i.parent && (
            <>
              <dt>Company</dt>
              <dd>
                {i.parent}
                <Proof
                  quotes={quotesFor('company')}
                  name={i.name}
                  need={hasQuotes}
                />
              </dd>
            </>
          )}
        </dl>
      </div>

      <div className="sec">
        <h4>Your data</h4>
        <dl>
          <dt>Stored in</dt>
          <dd>
            {isUnk(i.location) ? (
              <Val v={i.location} />
            ) : (
              prettyLoc(i.location as string)
            )}
          </dd>
          <dt>Hosting provider</dt>
          <dd>
            {i.providerSplit ? (
              <>
                <b>European-owned:</b>{' '}
                <LinkedText text={i.providerSplit.eu} self={i.name} />
                <br />
                <b>US-owned:</b>{' '}
                <LinkedText text={i.providerSplit.us} self={i.name} />
              </>
            ) : isUnk(i.provider) ? (
              <Val v={i.provider} />
            ) : (
              <>
                <LinkedText text={i.provider as string} self={i.name} />
                {!isUnk(i.providerCountry) &&
                  i.providerCountry !== '—' &&
                  i.providerCountry !== 'mixed' &&
                  ` ${i.providerCountry}`}
              </>
            )}
            <Proof
              quotes={quotesFor('hosting')}
              name={i.name}
              need={hasQuotes && !isUnk(i.provider)}
            />
          </dd>
          <dt>AI processed by</dt>
          <dd>
            {i.ai.c === 'unk' && i.ai.t === 'Not named' ? (
              <span className="unk">Not found yet</span>
            ) : (
              <LinkedText text={i.ai.t} self={i.name} />
            )}
            <Proof
              quotes={quotesFor('ai')}
              name={i.name}
              need={hasQuotes && i.ai.c !== 'unk'}
            />
          </dd>
          {i.regionChoice && (
            <>
              <dt>Region choice</dt>
              <dd>
                {i.regionChoice}
                <Proof
                  quotes={quotesFor('region')}
                  name={i.name}
                  need={hasQuotes}
                />
              </dd>
            </>
          )}
          <dt>Self-hosting</dt>
          <dd>
            <Val v={i.selfHost} />
          </dd>
        </dl>
        {hasLinks && (
          <p className="xhint">
            Names marked → are also on the Atlas. Click to preview their card.
          </p>
        )}
      </div>

      {i.specs && (
        <div className="sec">
          <h4>Product details</h4>
          <dl>
            {i.specs.map(([k, v]) => (
              <div key={k} className="dlrow">
                <dt>{k}</dt>
                <dd>
                  {/^Not checked/.test(v) ? (
                    <span className="unk">Not checked</span>
                  ) : (
                    v
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {siblings.length > 0 && (
        <div className="sec">
          <h4>Also from {i.company}</h4>
          <div className="bset">
            {siblings.map((x) => (
              <XLink
                key={x.name}
                target={x.name}
                onOpen={showPreview}
                className="pill xl"
              >
                {x.name} · {x.cats.map((c) => categories[c]).join(', ')}
              </XLink>
            ))}
          </div>
        </div>
      )}

      {usedBy.length > 0 && (
        <div className="sec">
          <h4>Used by other services on the Atlas</h4>
          <div className="bset">
            {usedBy.map((n) => (
              <XLink
                key={n}
                target={n}
                onOpen={showPreview}
                className="pill xl"
              >
                {n}
              </XLink>
            ))}
          </div>
        </div>
      )}

      <div className="sec">
        <h4>{otherSourcesHeading(i)}</h4>
        {i.sourcesVerified && (
          <p className="verified">
            ✓ Sources checked by the Atlas ·{' '}
            {new Date(i.sourcesVerified).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        )}
        <div className="ev">
          <span className="evdot" style={{ background: ev[1] }} />
          Evidence: {ev[0]}
        </div>
        {sourcesWithoutQuotes(i).length ? (
          <ul className="srcs">
            {sourcesWithoutQuotes(i).map((s) => (
              <li key={s}>
                <a
                  href={s}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track(`source/${i.name}`)}
                >
                  {sourceLabel(s)}
                </a>
                <small>checked {checked}</small>
              </li>
            ))}
          </ul>
        ) : i.quotes?.length ? (
          <p className="corr">Every source is shown with its quote above.</p>
        ) : (
          <p className="corr">No public source found.</p>
        )}
      </div>

      <div className="foot">
        <a
          className="btn pri"
          href={i.link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(`visit/${i.name}`)}
        >
          Visit {host(i.link)}
        </a>
        <button className="btn" type="button" onClick={() => setCorr(!corr)}>
          Suggest a correction
        </button>
      </div>
      {corr && (
        <p className="corr">
          Work at {i.company || i.name} or spotted something out of date? Send
          us the source (subprocessor list, DPA, privacy policy) and we&apos;ll
          update the card with a link.{' '}
          <a href={correctionUrl} target="_blank" rel="noopener noreferrer">
            Open an issue on GitHub
          </a>{' '}
          or email{' '}
          <a
            href={`mailto:contact@aiatlas.eu?subject=${encodeURIComponent(`Correction: ${i.name}`)}`}
          >
            contact@aiatlas.eu
          </a>
          .
        </p>
      )}
    </div>
  );
}
