/**
 * sectionStore.ts
 * A tiny framework-free store holding the id of the section currently in view.
 * Written by the navbar's IntersectionObserver, read by the navbar (active pill)
 * and by the WebGL background shader (to shift its colour palette per section).
 */

type Listener = () => void;

let current = "top";
const listeners = new Set<Listener>();

/** Returns the id of the section currently in view ("top" = hero). */
export function getActiveSection(): string {
  return current;
}

/** Updates the active section and notifies subscribers (no-op if unchanged). */
export function setActiveSection(id: string): void {
  if (id === current) return;
  current = id;
  listeners.forEach((l) => l());
}

/** Subscribe to changes; returns an unsubscribe function (useSyncExternalStore-compatible). */
export function subscribeActiveSection(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
