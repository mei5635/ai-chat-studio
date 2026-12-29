// 看過的結局。跨聊天室共用，刪掉作品也不會不見。
const KEY = 'acs-story-log';
export type StoryLog = Record<string, string[]>;
export function readLog(): StoryLog {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
export function addToLog(story: string, ending: string) {
  const log = readLog();
  try { localStorage.setItem(KEY, JSON.stringify({ ...log, [story]: [...new Set([...(log[story] ?? []), ending])] })); } catch { /* 空間不足時只是少記一筆 */ }
}
