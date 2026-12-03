export type ProductLine = "NUCC" | "prod" | "SFC" | "other";

export type SessionIndexEntry = {
  sessionId: string;
  title: string;
  productLine: ProductLine;
  updatedAt: string;
};

export const SESSION_INDEX_KEY = "hub:session-index";
export const sessionMetaKey = (sessionId: string) => `hub:session:${sessionId}:meta`;

export type SessionMeta = {
  productLine: ProductLine;
  title?: string;
};

export async function readIndex(
  kv: { get: (key: string) => Promise<unknown> },
): Promise<SessionIndexEntry[]> {
  const raw = await kv.get(SESSION_INDEX_KEY);
  if (!Array.isArray(raw)) return [];
  return raw as SessionIndexEntry[];
}

export async function upsertIndexEntry(
  kv: { get: (key: string) => Promise<unknown>; put: (key: string, value: unknown) => Promise<void> },
  entry: SessionIndexEntry,
): Promise<SessionIndexEntry[]> {
  const current = await readIndex(kv);
  const next = [entry, ...current.filter((e) => e.sessionId !== entry.sessionId)].slice(0, 200);
  await kv.put(SESSION_INDEX_KEY, next);
  return next;
}

export function filterByProductLine(
  entries: SessionIndexEntry[],
  productLine: ProductLine | "all",
): SessionIndexEntry[] {
  if (productLine === "all") return entries;
  return entries.filter((e) => e.productLine === productLine);
}