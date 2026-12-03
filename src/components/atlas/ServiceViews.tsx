'use client';

import { Item, SearchHit, catNames, isFullyEU, slug } from '../../lib/atlas';
import { useAtlas } from './AtlasContext';
import {
  AiPill,
  Badges,
  Chevron,
  EuropeanOption,
  FullyEU,
  HostPills,
  OwnerPills,
} from './Pills';
import { ServiceDetails } from './ServiceDetails';
import { track } from '../../lib/track';

type Why = SearchHit['reason'];

export function ServiceCard({ i, why }: { i: Item; why?: Why }) {
  const { categories } = useAtlas();
  return (
    <details
      className={`card st-${i.status}${why ? ' uses' : ''}`}
      data-name={i.name}
      id={`s-${slug(i.name)}`}
      onToggle={(e) => e.currentTarget.open && track(`open/${i.name}`)}
    >
      <summary>
        <div className="row1">
          <span className="nm">
            <span className="flag" aria-label="Country">
              {i.country}
            </span>
            {i.name}
          </span>
          <span className="rt">
            <span className="cat">{catNames(i, categories)}</span>
          </span>
        </div>
        {isFullyEU(i) ? <FullyEU /> : i.europeanOption && <EuropeanOption />}
        <p className="desc">{i.desc}</p>
        <Badges i={i} />
        <span className="more">
          <span>
            <span className="show">Company, hosting &amp; sources</span>
            <span className="hide">Hide details</span>
          </span>
          <Chevron />
        </span>
      </summary>
      <ServiceDetails i={i} />
    </details>
  );
}

export function ServiceRow({ i, why }: { i: Item; why?: Why }) {
  const { categories } = useAtlas();
  return (
    <details
      className={`lrow st-${i.status}${why ? ' uses' : ''}`}
      data-name={i.name}
      id={`s-${slug(i.name)}`}
      onToggle={(e) => e.currentTarget.open && track(`open/${i.name}`)}
    >
      <summary>
        <span className="ln">
          <b>
            <span className="flag">{i.country}</span>
            {i.name}
            {isFullyEU(i) ? (
              <FullyEU small />
            ) : (
              i.europeanOption && <EuropeanOption small />
            )}
          </b>
          <small>{i.desc}</small>
        </span>
        <span className="lc c-cat">{catNames(i, categories)}</span>
        <span className="cell c-host">
          <HostPills i={i} small />
        </span>
        <span className="cell c-own">
          <OwnerPills i={i} small />
        </span>
        <span className="cell c-ai">
          <AiPill i={i} small />
        </span>
        <Chevron />
      </summary>
      <ServiceDetails i={i} />
    </details>
  );
}

export function ListHead({ first = 'Service' }: { first?: string }) {
  return (
    <div className="lhead" aria-hidden="true">
      <span>{first}</span>
      <span>Category</span>
      <span>Hosting</span>
      <span>Owner</span>
      <span>AI</span>
      <span />
    </div>
  );
}

export function MiniCard({
  i,
  onClose,
  onOpen,
}: {
  i: Item;
  onClose: () => void;
  onOpen: () => void;
}) {
  return (
    <>
      <div className="xp-h">
        <b>
          <span className="flag">{i.country}</span>
          {i.name}
        </b>
        {isFullyEU(i) ? (
          <FullyEU small />
        ) : (
          i.europeanOption && <EuropeanOption small />
        )}
        <button
          className="xp-x"
          type="button"
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <p className="xp-d">{i.desc}</p>
      <Badges i={i} small />
      <div className="xp-f">
        <button className="btn pri" type="button" onClick={onOpen}>
          Open full card
        </button>
      </div>
    </>
  );
}
