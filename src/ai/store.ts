// AI 模式的設定。金鑰只存在這台裝置的 localStorage，不會寫進作品、匯出圖片或網站程式。
import { useSyncExternalStore } from 'react';

export type AiState = {
  key: string;
  on: boolean;
  /** 金鑰被 Google 拒絕，重新測試成功前不再呼叫。 */
  bad?: boolean;
  /** 暫時不能用的模型，值是可以再試的時間。 */
  rest: Record<string, number>;
};
const KEY = 'acs-ai';
const empty: AiState = { key: '', on: false, rest: {} };

function read(): AiState {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v.key === 'string' ? { ...empty, ...v, rest: v.rest ?? {} } : empty; } catch { return empty; }
}
let state = read();
const listeners = new Set<() => void>();
const publish = () => listeners.forEach(f => f());
/** 另一個分頁改了設定時跟著更新。 */
window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) { state = read(); publish(); } });

export const getAi = () => state;
/** 回傳有沒有存進裝置；存不進去時這次開啟期間仍然有效。 */
export function setAi(part: Partial<AiState>): boolean {
  state = { ...state, ...part };
  let saved = true;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { saved = false; }
  publish();
  return saved;
}
export function forgetAi() {
  state = empty;
  try { localStorage.removeItem(KEY); } catch { /* 沒有儲存空間就沒有東西要刪 */ }
  publish();
}
export const useAi = () => useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f); }; }, getAi);
export const aiReady = (s: AiState) => s.on && !!s.key && !s.bad;
