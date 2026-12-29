import { useEffect, useState } from 'react';

export type DayPart = 'morning' | 'day' | 'dusk' | 'night';
export const dayPart = (d = new Date()): DayPart => {
  const h = d.getHours();
  return h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'dusk' : 'night';
};
export const clockText = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const dateText = (d: Date) => `${d.getMonth() + 1}月${d.getDate()}日 星期${'日一二三四五六'[d.getDay()]}`;

/** 裝置的真實時間，剛好在換分鐘時更新；切到背景再回來也會立刻對時。 */
export function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer = 0;
    const tick = () => { const d = new Date(); setNow(d); window.clearTimeout(timer); timer = window.setTimeout(tick, 60_050 - d.getSeconds() * 1000 - d.getMilliseconds()); };
    tick();
    const wake = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', wake);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', wake); };
  }, []);
  return now;
}
