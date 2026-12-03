// Anonymous click counts via GoatCounter events (no cookies, nothing per
// person). Events show up in the GoatCounter dashboard next to page views
// without changing the URL. Never pass anything a visitor typed.

type GoatCounter = {
  count?: (o: { path: string; title?: string; event?: boolean }) => void;
};

export function track(name: string) {
  try {
    const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
    gc?.count?.({ path: name, title: name, event: true });
  } catch {
    // Counting must never break the page (e.g. blocked by an ad blocker).
  }
}
