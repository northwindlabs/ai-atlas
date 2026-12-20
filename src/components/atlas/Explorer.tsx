'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Item,
  US,
  buildLinker,
  isFullyEU,
  isMixed,
  isUSproc,
  isUnk,
  searchHit,
  SearchHit,
} from '../../lib/atlas';
import { AtlasContext, AtlasCtx } from './AtlasContext';
import { ListHead, MiniCard, ServiceCard, ServiceRow } from './ServiceViews';
import { track } from '../../lib/track';

type View = 'cards' | 'list' | 'company';
interface Filters {
  q: string;
  cat: string;
  sov: string;
  own: string;
  ai: string;
  fully: boolean;
}
const EMPTY: Filters = {
  q: '',
  cat: '',
  sov: 'all',
  own: 'all',
  ai: 'all',
  fully: false,
};

const SOV_DEFS: [string, string][] = [
  ['all', 'All'],
  ['3', 'European-owned servers'],
  ['2', 'EU data, US-owned provider involved'],
  ['1', 'US by default'],
  ['0', 'Hosting not confirmed yet'],
  ['mixed', 'Multiple providers'],
  ['usproc', 'Some US processing'],
  ['region', 'Choose region'],
  ['selfhost', 'Self-host option'],
  ['openmodel', 'Open model'],
];
const OWN_DEFS: [string, string][] = [
  ['all', 'All'],
  ['eu', 'European legal entity'],
  ['us', 'US legal entity'],
  ['deal', 'Acquired or being acquired'],
  ['unk', 'Legal entity not checked'],
];
const AI_DEFS: [string, string][] = [
  ['all', 'All'],
  ['eu', 'European AI'],
  ['open', 'Open models, hosted in Europe'],
  ['mixed', 'European + US AI'],
  ['us', 'US AI models'],
  ['choice', 'Choose EU or US models'],
  ['unk', 'AI provider not found yet'],
];

const sovOK = (i: Item, k: string) => {
  const o = i.hostOptions || [];
  switch (k) {
    case 'all':
      return true;
    case 'mixed':
      return isMixed(i);
    case 'usproc':
      return isUSproc(i);
    case 'region':
      return o.includes('region');
    case 'selfhost': // includes "partly self-hostable"
      return o.includes('selfhost') || o.includes('selfhost-partly');
    case 'openmodel':
      return o.includes('open-model');
    default:
      return String(i.sov) === k;
  }
};
const ownOK = (i: Item, k: string) => {
  const lg = i.legal;
  switch (k) {
    case 'us':
      return lg === US;
    case 'eu':
      return !!lg && !isUnk(lg) && lg !== US;
    case 'deal':
      return i.labels.some((l) => /owned by|acquisition|merging/i.test(l));
    case 'unk':
      return !lg || isUnk(lg);
    default:
      return true;
  }
};
const aiOK = (i: Item, k: string) => k === 'all' || i.ai?.c === k;

export default function Explorer({
  items,
  categories,
  checked,
}: {
  items: Item[];
  categories: Record<string, string>;
  checked: string;
}) {
  const [f, setF] = useState<Filters>(EMPTY);
  const [view, setView] = useState<View>('cards');
  const set = (p: Partial<Filters>) => setF((s) => ({ ...s, ...p }));

  // Remember the chosen view per browser.
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('atlas-view') || '{}');
      if (s.view) setView(s.view);
    } catch {}
    // Shareable searches: /?q=scaleway&view=list
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setF((prev) => ({ ...prev, q }));
    const v = params.get('view');
    if (v === 'cards' || v === 'list' || v === 'company') setView(v);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('atlas-view', JSON.stringify({ view }));
    } catch {}
  }, [view]);

  const linker = useMemo(() => buildLinker(items), [items]);
  const byName = useMemo(() => new Map(items.map((i) => [i.name, i])), [items]);

  const pool = items;
  const usedCats = useMemo(
    () =>
      Object.entries(categories).filter(([k]) =>
        pool.some((i) => i.cats.includes(k))
      ),
    [pool, categories]
  );

  const matches = useCallback(
    (i: Item, o: Partial<Filters> = {}) => {
      const s = { ...f, ...o };
      const q = s.q.trim();
      return (
        (!s.cat || i.cats.includes(s.cat)) &&
        sovOK(i, s.sov) &&
        ownOK(i, s.own) &&
        aiOK(i, s.ai) &&
        (!s.fully || isFullyEU(i)) &&
        (!q || searchHit(i, q, categories) !== null)
      );
    },
    [f, categories]
  );

  // Search hits: services named like the query come first; services that only
  // use it (as hosting or AI provider) come last.
  const hits = useMemo(() => {
    const m = new Map<string, SearchHit>();
    if (f.q.trim())
      pool.forEach((i) => {
        const h = searchHit(i, f.q, categories);
        if (h) m.set(i.name, h);
      });
    return m;
  }, [pool, f.q, categories]);

  const matched = useMemo(
    () =>
      pool
        .filter((i) => matches(i))
        .sort(
          (a, b) =>
            (hits.get(a.name)?.rank ?? 0) - (hits.get(b.name)?.rank ?? 0) ||
            (b.sov ?? -1) - (a.sov ?? -1) ||
            a.name.localeCompare(b.name)
        ),
    [pool, matches, hits]
  );
  const why = (i: Item) => hits.get(i.name)?.reason;

  // Count what people search for, once they stop typing. Only typed searches
  // count (not links that fill the box). Anything that could be personal, like
  // an email address or a long number, is never sent.
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastSearch = useRef('');
  const trackSearch = (value: string) => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      const term = value.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 40);
      if (term.length < 2 || term === lastSearch.current) return;
      if (/@|\d{4,}/.test(term)) return;
      lastSearch.current = term;
      const found = pool.some((i) => searchHit(i, term, categories) !== null);
      track(`${found ? 'search' : 'search-none'}/${term}`);
    }, 1500);
  };
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  // Services that only match because they use the searched provider are shown
  // after the direct matches, below a divider. Only when the search has
  // narrowed to one service (e.g. "scaleway"), or found no service by name
  // (e.g. "azure"), so short searches like "a" don't list every user.
  const direct = useMemo(
    () => matched.filter((i) => !hits.get(i.name)?.reason),
    [matched, hits]
  );
  const showUsers =
    direct.length === 1 || (direct.length === 0 && f.q.trim().length >= 3);
  const users = useMemo(
    () => (showUsers ? matched.filter((i) => hits.get(i.name)?.reason) : []),
    [showUsers, matched, hits]
  );
  const list = useMemo(() => [...direct, ...users], [direct, users]);
  const usesDivider = users.length > 0 && (
    <div className="uses-divider">
      <b>Services that use {why(users[0])!.term}</b>
      <span>
        {users.length} {users.length === 1 ? 'service' : 'services'}
      </span>
    </div>
  );

  const live = pool;
  const n = (fn: (i: Item) => boolean) => live.filter(fn).length;
  const stats: [number, string, string][] = [
    [live.length, 'services mapped', ''],
    [n(isFullyEU), 'fully European', 's3'],
    [n((i) => i.sov === 3), 'on European-owned servers', 's3'],
    [n((i) => i.sov === 2), 'EU data, US provider involved', 's2'],
    [n((i) => i.sov === 1), 'US by default', 's1'],
    [n((i) => i.sov === 0), 'hosting not confirmed yet', 's0'],
  ];

  // ---- Preview popover -----------------------------------------------------
  const [pop, setPop] = useState<{
    name: string;
    left: number;
    top: number;
    width: number;
    above: boolean;
    anchorTop: number;
  } | null>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const hideT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const showT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const quietUntil = useRef(0);

  const showPreview = useCallback((target: string, a: HTMLElement) => {
    clearTimeout(hideT.current);
    const r = a.getBoundingClientRect();
    const w = Math.min(340, window.innerWidth - 24);
    let left = r.left + window.scrollX;
    left = Math.max(
      12 + window.scrollX,
      Math.min(left, window.scrollX + window.innerWidth - w - 12)
    );
    setPop({
      name: target,
      left,
      top: r.bottom + 8 + window.scrollY,
      width: w,
      above: false,
      anchorTop: r.top + window.scrollY,
    });
  }, []);
  const hidePreview = useCallback(() => {
    clearTimeout(showT.current);
    setPop(null);
  }, []);

  // Flip above the link if it would overflow the viewport.
  useEffect(() => {
    if (!pop || pop.above || !popRef.current) return;
    const h = popRef.current.offsetHeight;
    const bottom = pop.top - window.scrollY + h;
    const topIfAbove = pop.anchorTop - 8 - h;
    if (bottom > window.innerHeight && topIfAbove - window.scrollY > 0)
      setPop({ ...pop, top: topIfAbove, above: true });
  }, [pop]);

  // Hover preview on devices with a mouse; close on Escape, resize, outside click.
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover)').matches;
    const over = (e: MouseEvent) => {
      if (!canHover || Date.now() < quietUntil.current) return;
      const t = e.target as HTMLElement;
      const a = t.closest<HTMLElement>('a.xl');
      if (a) {
        clearTimeout(hideT.current);
        clearTimeout(showT.current);
        showT.current = setTimeout(() => showPreview(a.dataset.goto!, a), 220);
        return;
      }
      if (t.closest('.xpop')) {
        clearTimeout(hideT.current);
        return;
      }
      clearTimeout(showT.current);
      clearTimeout(hideT.current);
      hideT.current = setTimeout(() => setPop(null), 250);
    };
    const click = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest('.xpop') && !t.closest('a.xl')) setPop(null);
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setPop(null);
    const resize = () => setPop(null);
    document.addEventListener('mouseover', over);
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('mouseover', over);
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', resize);
    };
  }, [showPreview]);

  // ---- Jump to a card --------------------------------------------------------
  const pendingOpen = useRef<string | null>(null);
  const goTo = useCallback(
    (name: string) => {
      quietUntil.current = Date.now() + 900;
      setF({ ...EMPTY, q: name });
      hidePreview();
      pendingOpen.current = name;
    },
    [hidePreview]
  );
  useEffect(() => {
    const name = pendingOpen.current;
    if (!name) return;
    pendingOpen.current = null;
    const d = [
      ...document.querySelectorAll<HTMLDetailsElement>('#atlas-grid details'),
    ].find((el) => el.dataset.name === name);
    if (d) {
      d.open = true;
      d.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  const ctx: AtlasCtx = {
    items,
    byName,
    categories,
    checked,
    linker,
    showPreview,
    goTo,
  };
  const popItem = pop ? byName.get(pop.name) : undefined;

  // ---- Filter chips with live counts ---------------------------------------
  const chipRow = (
    key: 'sov' | 'own' | 'ai',
    defs: [string, string][],
    label: string
  ) => (
    <>
      <span className="blab">{label}</span>
      <div className="chips" role="group" aria-label={`Filter by ${label}`}>
        {defs.map(([k, l]) => {
          const count = pool.filter((i) =>
            matches(i, { [key]: k, q: '', fully: false })
          ).length;
          const on = f[key] === k;
          return (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={on}
              disabled={count === 0 && !on}
              // Clicking the active chip again turns it off and goes back to All.
              onClick={() => set({ [key]: on && k !== 'all' ? 'all' : k })}
            >
              {l} <span className="num">{count}</span>
            </button>
          );
        })}
      </div>
    </>
  );

  // Companies view: group by company, keeping direct matches and the
  // "services that use" section apart.
  const groupBy = (its: Item[]) => {
    const map = new Map<string, Item[]>();
    its.forEach((i) => {
      const k = i.company || i.name;
      map.set(k, [...(map.get(k) || []), i]);
    });
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  };
  const directGroups = useMemo(() => groupBy(direct), [direct]);
  const userGroups = useMemo(() => groupBy(users), [users]);
  const groups = [...directGroups, ...userGroups];
  const companyRows = (gs: [string, Item[]][]) =>
    gs.map(([k, its]) =>
      its.length > 1 ? (
        <div className="cgroup" key={k}>
          <div className="chead">
            <span className="flag">{its[0].country}</span>
            <b>{k}</b>
            <span className="pill sm">{its.length} products</span>
          </div>
          {its.map((i) => (
            <ServiceRow key={i.name} i={i} why={why(i)} />
          ))}
        </div>
      ) : (
        <ServiceRow key={k} i={its[0]} why={why(its[0])} />
      )
    );

  const filtersActive =
    f.q ||
    f.cat ||
    f.sov !== 'all' ||
    f.own !== 'all' ||
    f.ai !== 'all' ||
    f.fully;

  return (
    <AtlasContext.Provider value={ctx}>
      <div className="stats" aria-label="Atlas in numbers">
        {stats.map(([v, l, tone]) => (
          <div key={l} className={`stat ${tone}`}>
            <b>{v}</b>
            <span>{l}</span>
          </div>
        ))}
      </div>

      <div className="panel" id="explore">
        <div className="controls">
          <input
            type="search"
            value={f.q}
            onChange={(e) => {
              set({ q: e.target.value });
              trackSearch(e.target.value);
            }}
            placeholder="Search services, countries, providers…"
            aria-label="Search"
          />
          <select
            value={f.cat}
            onChange={(e) => {
              set({ cat: e.target.value });
              if (e.target.value) track(`category/${e.target.value}`);
            }}
            aria-label="Category"
          >
            <option value="">All categories</option>
            {usedCats.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="frows">
          {chipRow('sov', SOV_DEFS, 'Hosting')}
          {chipRow('own', OWN_DEFS, 'Owner')}
          {chipRow('ai', AI_DEFS, 'AI')}
        </div>
        <div className="controls between">
          <div className="controls">
            <label className="toggle">
              <input
                type="checkbox"
                checked={f.fully}
                onChange={(e) => {
                  set({ fully: e.target.checked });
                  if (e.target.checked) track('filter/fully-european');
                }}
              />
              Only fully European
            </label>
          </div>
          <div className="seg" role="group" aria-label="View">
            {(
              [
                ['cards', 'Cards'],
                ['list', 'List'],
                ['company', 'Companies'],
              ] as [View, string][]
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                aria-pressed={view === k}
                onClick={() => {
                  if (k !== view) track(`view/${k}`);
                  setView(k);
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="count">
        Showing {list.length} of {pool.length}
        {view === 'company' && list.length
          ? ` · ${groups.length} companies`
          : ''}
        {filtersActive && (
          <button className="linkbtn" type="button" onClick={() => setF(EMPTY)}>
            Clear filters
          </button>
        )}
      </p>

      <div id="atlas-grid" className={view === 'cards' ? 'grid' : 'list'}>
        {!list.length ? (
          <div className="empty">No services match. Try another filter.</div>
        ) : view === 'cards' ? (
          <>
            {direct.map((i) => (
              <ServiceCard key={i.name} i={i} />
            ))}
            {usesDivider}
            {users.map((i) => (
              <ServiceCard key={i.name} i={i} why={why(i)} />
            ))}
          </>
        ) : view === 'list' ? (
          <>
            <ListHead />
            {direct.map((i) => (
              <ServiceRow key={i.name} i={i} />
            ))}
            {usesDivider}
            {users.map((i) => (
              <ServiceRow key={i.name} i={i} why={why(i)} />
            ))}
          </>
        ) : (
          <>
            <ListHead first="Company / product" />
            {companyRows(directGroups)}
            {usesDivider}
            {companyRows(userGroups)}
          </>
        )}
      </div>

      {pop && popItem && (
        <div
          ref={popRef}
          className="xpop"
          role="dialog"
          aria-label={`Preview of ${popItem.name}`}
          style={{ left: pop.left, top: pop.top, width: pop.width }}
        >
          <MiniCard
            i={popItem}
            onClose={hidePreview}
            onOpen={() => goTo(popItem.name)}
          />
        </div>
      )}
    </AtlasContext.Provider>
  );
}
