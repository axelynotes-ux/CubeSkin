// Pembungkus IndexedDB: store "projects" dan "poses"
let connection;
const open = () => connection ??= new Promise((resolve, reject) => {
  const request = indexedDB.open('cubeskin', 1);
  request.onupgradeneeded = () => ['projects', 'poses'].forEach(s => request.result.createObjectStore(s, { keyPath: 'id' }));
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
async function run(store, mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const request = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}
export const put = (store, value) => run(store, 'readwrite', s => s.put(value));
export const all = store => run(store, 'readonly', s => s.getAll());
export const del = (store, id) => run(store, 'readwrite', s => s.delete(id));
