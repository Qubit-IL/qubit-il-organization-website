/**
 * Stands in for the browser's cookies inside a request, which Next's `cookies()` reads and writes.
 * payload-totp keeps "entered a code this session" in a cookie, so its tests set and read it here.
 */
const store = new Map<string, string>();

export const cookieJar = {
  get: (name: string) => (store.has(name) ? { name, value: store.get(name)! } : undefined),
  getAll: () => [...store].map(([name, value]) => ({ name, value })),
  has: (name: string) => store.has(name),
  set: (name: string, value: string) => void store.set(name, value),
  delete: (name: string) => void store.delete(name),
  /** Empties the jar: a fresh browser. */
  clear: () => store.clear(),
};
