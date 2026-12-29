// 開啟 app 後趁空檔下載其餘的劇情。還沒好之前，先用 engine.ts 內建的第一批故事。
import { useSyncExternalStore } from 'react';
import { addStories } from './engine';

let state: 'loading' | 'ready' | 'failed' = 'loading';
let loading: Promise<void> | undefined;
const waiting = new Set<() => void>();
const become = (next: typeof state) => { state = next; waiting.forEach(f => f()); };

/** 下載失敗（例如離線）不會丟錯，之後再呼叫會重試。 */
export function loadStories(): Promise<void> {
  return loading ??= import('./more').then(m => { addStories(m.moreScripts, m.moreSecrets); become('ready'); }, () => { loading = undefined; become('failed'); });
}
const subscribe = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f); }; };
export const useStoryLibrary = () => useSyncExternalStore(subscribe, () => state);

if (typeof window !== 'undefined') {
  window.setTimeout(loadStories, 600);
  window.addEventListener('online', () => { if (state === 'failed') loadStories(); });
}
