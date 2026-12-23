// Saved writing pages, per child, on this device (IndexedDB). In a demo, or when the browser
// blocks storage, pages last only until the screen is closed.
const DB = "mighty-writing", STORE = "pages";
const memory = new Map();

const demo = () => { try { return Boolean(localStorage.getItem("mightyMini.demo")); } catch { return false; } };

let opening = null;
function open() {
  opening ||= new Promise((resolve) => {
    if (demo()) return resolve(null);
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" }).createIndex("kid", "kid");
      req.onsuccess = () => { navigator.storage?.persist?.().catch(() => {}); resolve(req.result); };
      req.onerror = req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  return opening;
}

async function run(mode, work) {
  const db = await open();
  if (!db) return undefined;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = work(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

/** True when pages will still be here next time. */
export const keepsPages = async () => Boolean(await open());

export async function savePage(kid, page) {
  const entry = { ...page, kid, saved: Date.now() };
  if (await open()) await run("readwrite", (s) => s.put(entry));
  else memory.set(entry.id, structuredClone(entry));
}

export async function removePage(id) {
  if (await open()) await run("readwrite", (s) => s.delete(id));
  else memory.delete(id);
}

/** Newest first. */
export async function listPages(kid) {
  const all = (await open())
    ? await run("readonly", (s) => s.index("kid").getAll(kid))
    : [...memory.values()].filter((p) => p.kid === kid);
  return all.sort((a, b) => b.saved - a.saved);
}
