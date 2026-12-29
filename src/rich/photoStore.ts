// 上傳的照片存在 IndexedDB，不佔 localStorage 的容量；訊息裡只記照片編號。
import { useEffect, useState } from 'react';
import { shrinkImage } from '../theme';
import type { Photo } from './types';

const DAY = 86400000;
const cache = new Map<string, string>();
let opening: Promise<IDBDatabase> | undefined;

function db() {
  return opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('acs-photos', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('photos', { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const tx = (await db()).transaction('photos', mode);
  const req = work(tx.objectStore('photos'));
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

export async function savePhoto(file: File): Promise<Photo> {
  const { src, w, h } = await shrinkImage(file, 900, 0.78);
  const id = `photo-${crypto.randomUUID()}`;
  try {
    await run('readwrite', s => s.put({ id, src, at: Date.now() }));
    cache.set(id, src);
    return { type: 'photo', photo: id, w, h };
  } catch {
    return { type: 'photo', src, w, h };
  }
}

/** undefined：讀取中；空字串：找不到照片。 */
export function usePhoto({ photo, src }: Photo): string | undefined {
  const known = src ?? (photo ? cache.get(photo) : '');
  const [loaded, setLoaded] = useState<{ id?: string; src: string }>();
  useEffect(() => {
    if (known !== undefined || !photo) return;
    let live = true;
    run<{ src: string } | undefined>('readonly', s => s.get(photo))
      .then(row => { if (row) cache.set(photo, row.src); if (live) setLoaded({ id: photo, src: row?.src ?? '' }); })
      .catch(() => { if (live) setLoaded({ id: photo, src: '' }); });
    return () => { live = false; };
  }, [photo, known]);
  return known ?? (loaded?.id === photo ? loaded?.src : undefined);
}

/** 清掉已經沒有任何作品使用的照片。剛存一天內的先不動，避免和其他分頁互相影響。 */
export async function cleanPhotos() {
  try {
    const saved = localStorage.getItem('acs-projects');
    if (!saved || !Array.isArray(JSON.parse(saved))) return;
    const everything = Object.keys(localStorage).map(k => localStorage.getItem(k)).join('\n');
    const rows = await run<{ id: string; at: number }[]>('readonly', s => s.getAll());
    for (const row of rows) if (Date.now() - row.at > DAY && !everything.includes(row.id)) await run('readwrite', s => s.delete(row.id));
  } catch { /* 清理失敗不影響使用 */ }
}
