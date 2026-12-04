'use client';

import { useState } from 'react';
import { EV, Item, host, isFullyEU, isUnk, prettyLoc } from '../../lib/atlas';
import { LinkedText, XLink, useAtlas } from './AtlasContext';
import { track } from '../../lib/track';

function Val({ v, unk = 'Not found yet' }: { v: string | null; unk?: string }) {
  if (isUnk(v))
    return (
      <span className="unk">{v === 'unverified' ? 'Not verified' : unk}</span>
    );
  return <>{v}</>;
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

export function ServiceDetails({ i }: { i: Item }) {
  const { items, categories, checked, linker, showPreview } = useAtlas();
  const [corr, setCorr] = useState(false);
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
          <p className="about">{i.about}</p>
        </div>
      )}

      {isFullyEU(i) && i.fullyEuropean && (
        <div className="sec">
          <h4>Fully European</h4>
          <p className="about">
            Covers: {i.fullyEuropean.scope}.{' '}
            <a
              href={i.fullyEuropean.legalEntityProof}
              target="_blank"
              rel="noopener noreferrer"
            >
              Legal entity proof
            </a>{' '}
            ·{' '}
            <a
              href={i.fullyEuropean.hostingProof}
              target="_blank"
              rel="noopener noreferrer"
            >
              Hosting proof
            </a>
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
          </dd>
          {i.parent && (
            <>
              <dt>Company</dt>
              <dd>{i.parent}</dd>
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
          </dd>
          <dt>AI processed by</dt>
          <dd>
            {i.ai.c === 'unk' && i.ai.t === 'Not named' ? (
              <span className="unk">Not found yet</span>
            ) : (
              <LinkedText text={i.ai.t} self={i.name} />
            )}
          </dd>
          {i.regionChoice && (
            <>
              <dt>Region choice</dt>
              <dd>{i.regionChoice}</dd>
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
        <h4>Sources</h4>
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
        {i.sources.length ? (
          <ul className="srcs">
            {i.sources.map((s) => (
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
