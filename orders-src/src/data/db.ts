/** تخزين الجهاز: IndexedDB، وإن مُنع فالذاكرة فقط. */
let dbp: Promise<IDBDatabase | null> | undefined
const open = () => dbp ??= new Promise(ok => {
  try {
    const r = indexedDB.open('orders-app', 1)
    r.onupgradeneeded = () => { r.result.createObjectStore('docs', { keyPath: 'key' }); r.result.createObjectStore('meta') }
    r.onsuccess = () => ok(r.result); r.onerror = () => ok(null)
  } catch { ok(null) }
})
const done = (tx: IDBTransaction) => new Promise<void>((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error) })

export async function loadAll(): Promise<{ docs: any[]; meta: Record<string, any> }> {
  const db = await open(); if (!db) return { docs: [], meta: {} }
  const tx = db.transaction(['docs', 'meta']), a = tx.objectStore('docs').getAll(), k = tx.objectStore('meta').getAllKeys(), v = tx.objectStore('meta').getAll()
  await done(tx)
  return { docs: a.result, meta: Object.fromEntries(k.result.map((x, i) => [x, v.result[i]])) }
}
export async function saveDocs(docs: any[], clear = false) {
  const db = await open(); if (!db) return
  const tx = db.transaction('docs', 'readwrite'), s = tx.objectStore('docs')
  if (clear) s.clear()
  for (const d of docs) s.put(d)
  await done(tx)
}
export async function saveMeta(k: string, v: any) {
  const db = await open(); if (!db) return
  const tx = db.transaction('meta', 'readwrite'); tx.objectStore('meta').put(v, k); await done(tx)
}
