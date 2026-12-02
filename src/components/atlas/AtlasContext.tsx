'use client';

import { createContext, useContext } from 'react';
import type { Item, buildLinker } from '../../lib/atlas';

export interface AtlasCtx {
  items: Item[];
  byName: Map<string, Item>;
  categories: Record<string, string>;
  /** Human-readable date the data was checked, e.g. "1 Dec 2026". */
  checked: string;
  linker: ReturnType<typeof buildLinker>;
  showPreview: (target: string, anchor: HTMLElement) => void;
  goTo: (name: string) => void;
}

export const AtlasContext = createContext<AtlasCtx | null>(null);

export function useAtlas() {
  const ctx = useContext(AtlasContext);
  if (!ctx) throw new Error('useAtlas must be used inside <Explorer>');
  return ctx;
}

/** Text where names of other Atlas services become preview links. */
export function LinkedText({ text, self }: { text: string; self: string }) {
  const { linker, showPreview } = useAtlas();
  return (
    <>
      {linker.split(text, self).map((p, k) =>
        typeof p === 'string' ? (
          p
        ) : (
          <XLink key={k} target={p.target} onOpen={showPreview}>
            {p.alias}
          </XLink>
        )
      )}
    </>
  );
}

export function XLink({
  target,
  children,
  onOpen,
  className = 'xl',
}: {
  target: string;
  children: React.ReactNode;
  onOpen: (target: string, anchor: HTMLElement) => void;
  className?: string;
}) {
  return (
    <a
      href={`#s-${target}`}
      className={className}
      data-goto={target}
      title={`Open ${target} on the Atlas`}
      onClick={(e) => {
        e.preventDefault();
        onOpen(target, e.currentTarget);
      }}
    >
      {children} <span aria-hidden="true">→</span>
    </a>
  );
}
