// Guarda os saves no IndexedDB do navegador. Mesma forma de memoria() em career/save.js.
export function indexado(nome = "volei3d") {
  let db; const abre = () => (db ||= new Promise((ok, no) => { const r = indexedDB.open(nome, 1); r.onupgradeneeded = () => r.result.createObjectStore("saves"); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); }; r.onerror = () => { db = null; no(r.error); }; }));
  const faz = async (modo, f) => { const d = await abre(); return new Promise((ok, no) => { const t = d.transaction("saves", modo), q = f(t.objectStore("saves")); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error || new Error("Não consegui guardar o save")); }); };
  return { get: (k) => faz("readonly", (s) => s.get(k)), put: (o) => faz("readwrite", (s) => { for (const k in o) s.put(o[k], k); }), del: (l) => faz("readwrite", (s) => { for (const k of l) s.delete(k); }) };
}
