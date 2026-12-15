// Shared "Mes devis", stored by the site (api/outils-quotes.js) so Antony and
// Julien see the same list on every device. The draft being edited stays local.
import { toSavedItem } from './model';
import type { Quote, SavedQuote } from './model';

const API = '/api/outils-quotes/';

/** Thrown when the shared list can't be reached (offline, signed out, local dev). */
export class RemoteUnavailable extends Error {}
/** Thrown when the quote was saved again (by someone else, or elsewhere) since the draft was opened. */
export class SaveConflict extends Error { constructor(public current: SavedQuote | null) { super('conflict'); } }

async function call(init?: RequestInit, query = ''): Promise<unknown> {
  let res: Response;
  try { res = await fetch(API + query, { cache: 'no-store', ...init }); }
  catch { throw new RemoteUnavailable('network'); }
  if (res.status === 401 || res.status === 404 || res.status === 503) throw new RemoteUnavailable(String(res.status));
  const body = await res.json().catch(() => ({}));
  if (res.status === 409) throw new SaveConflict(toSavedItem((body as { item?: unknown }).item));
  if (!res.ok || !(body as { ok?: boolean }).ok) throw new Error((body as { error?: string }).error || String(res.status));
  return body;
}


export async function listRemote(): Promise<SavedQuote[]> {
  const body = await call() as { quotes?: unknown[] };
  return (body.quotes ?? []).map(toSavedItem).filter((s): s is SavedQuote => !!s); // skip malformed entries
}

/** Saves a quote. With `base` (the savedAt the draft started from, null for a new quote), refuses
 *  with SaveConflict when the shared copy has changed since; without it, replaces whatever is there. */
export async function saveRemote(quote: Quote, base?: string | null): Promise<SavedQuote> {
  const payload = base === undefined ? { quote } : { quote, base };
  const body = await call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }) as { item: SavedQuote };
  return body.item;
}

export async function deleteRemote(id: string): Promise<void> {
  await call({ method: 'DELETE' }, `?id=${encodeURIComponent(id)}`);
}

/** Merges saved items into a list (replacing by quote id), newest first. */
export const mergeSaved = (list: SavedQuote[], items: SavedQuote[]) => {
  const byId = new Map(list.map(s => [s.quote.id, s]));
  for (const item of items) byId.set(item.quote.id, item);
  return [...byId.values()].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
};

const MIGRATED_KEY = 'devis-web:shared-migrated:v1';
/** Quotes saved in this browser before sharing existed are uploaded once, then never again
 *  (otherwise a quote deleted on another device would come back from this one's cache). */
export function needsMigration() { try { return localStorage.getItem(MIGRATED_KEY) !== '1'; } catch { return false; } }
export function markMigrated() { try { localStorage.setItem(MIGRATED_KEY, '1'); } catch { /* private mode */ } }
