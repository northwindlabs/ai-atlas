import {
  AIL,
  Item,
  SOV,
  US,
  HOST_OPT,
  extraLabels,
  hqFlag,
  isMixed,
  isUSproc,
  isUnk,
} from '../../lib/atlas';

export function Meter({ n, small }: { n: Item['sov']; small?: boolean }) {
  if (n == null) return <span className="sov v0">Removed</span>;
  return (
    <span className={`sov v${n}${small ? ' sm' : ''}`} title={SOV[n].s}>
      <i aria-hidden="true">
        {[1, 2, 3].map((k) => (
          <b key={k} className={n >= k ? 'on' : ''} />
        ))}
      </i>
      {SOV[n].t}
    </span>
  );
}

export function FullyEU({ small }: { small?: boolean }) {
  return (
    <span
      className={`fe${small ? ' sm' : ''}`}
      title="European-owned servers, a checked European legal entity and AI that runs in Europe"
    >
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <path
          d="M2.5 6.2 5 8.5l4.5-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Fully European
    </span>
  );
}

export function EuropeanOption({ small }: { small?: boolean }) {
  return (
    <span
      className={`fe opt${small ? ' sm' : ''}`}
      title="A European setup is available, but it isn't the default or only option. See details."
    >
      European option
    </span>
  );
}

export function HostPills({ i, small }: { i: Item; small?: boolean }) {
  const sm = small ? ' sm' : '';
  return (
    <>
      <Meter n={i.sov} small={small} />
      {isMixed(i) && (
        <span
          className={`pill${sm}`}
          title="Data is spread across several hosting providers; see details"
        >
          Multiple providers
        </span>
      )}
      {isUSproc(i) && (
        <span
          className={`pill warn${sm}`}
          title="Some data, or some features, are processed in the US. See details."
        >
          Some US processing
        </span>
      )}
      {i.hostOptions?.map((k) => (
        <span key={k} className={`pill opt${sm}`} title={HOST_OPT[k][1]}>
          {HOST_OPT[k][0]}
        </span>
      ))}
    </>
  );
}

export function OwnerPills({ i, small }: { i: Item; small?: boolean }) {
  const sm = small ? ' sm' : '';
  const lg = i.legal;
  const t = 'The company customers sign contracts with';
  return (
    <>
      <span className={`pill${sm}`} title="Headquarters">
        {hqFlag(i)} HQ
      </span>
      {lg === US ? (
        <span className={`pill warn${sm}`} title={t}>
          🇺🇸 {small ? 'entity' : 'US legal entity'}
        </span>
      ) : lg && !isUnk(lg) ? (
        <span className={`pill${sm}`} title={t}>
          {lg} {small ? 'entity' : 'legal entity'}
        </span>
      ) : (
        <span className={`pill mut${sm}`} title="Legal entity not checked">
          {small ? 'entity ?' : 'Legal entity not checked'}
        </span>
      )}
      {extraLabels(i).map((l) => (
        <span key={l} className={`pill lbl${sm}`}>
          {l}
        </span>
      ))}
    </>
  );
}

export function AiPill({ i, small }: { i: Item; small?: boolean }) {
  const a = AIL[i.ai?.c] || AIL.unk;
  return (
    <span className={`pill ${a[1]}${small ? ' sm' : ''}`} title={i.ai?.t}>
      {a[0]}
    </span>
  );
}

export function Badges({ i, small }: { i: Item; small?: boolean }) {
  return (
    <div className="badges">
      <span className="blab">Hosting</span>
      <span className="bset">
        <HostPills i={i} small={small} />
      </span>
      <span className="blab">Owner</span>
      <span className="bset">
        <OwnerPills i={i} small={small} />
      </span>
      <span className="blab">AI</span>
      <span className="bset">
        <AiPill i={i} small={small} />
      </span>
    </div>
  );
}

export function Chevron() {
  return (
    <span className="chev" aria-hidden="true">
      <svg
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </span>
  );
}
