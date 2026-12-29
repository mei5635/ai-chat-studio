// 第三批插圖另外下載：開啟 app 後趁空檔先抓好，需要時還沒抓到就等一下。
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';

let art: Record<string, ReactNode> | undefined;
let loading: Promise<void> | undefined;
const waiting = new Set<() => void>();

/** 抓插圖；失敗（例如離線）不會丟錯，下次需要時再試。 */
export function loadArt(): Promise<void> {
  return loading ??= import('./moreArt').then(m => { art = m.default; waiting.forEach(f => f()); }, () => { loading = undefined; });
}
const subscribe = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f); }; };

/** needed 為真時才會去抓；還沒抓到時回傳 undefined。 */
export function useArt(id: string, needed: boolean): ReactNode {
  const all = useSyncExternalStore(subscribe, () => art);
  useEffect(() => { if (needed) loadArt(); }, [needed]);
  return needed ? all?.[id] : undefined;
}

if (typeof window !== 'undefined') window.setTimeout(loadArt, 2500);
