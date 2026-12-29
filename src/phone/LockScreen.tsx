import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChevronUp } from 'lucide-react';
import { Avatar, StatusIcons } from '../art';
import type { Person } from '../people';
import { clockText, dateText, dayPart, useClock } from './clock';
import { AppIcon, Wallpaper, type IconKind } from './phoneArt';

/** 角色訊息帶 who；App 提醒（抽卡、動態牆）帶 app。 */
export type Notice = { id: string; title: string; text: string; who?: Person; app?: IconKind };
type Props = {
  notices: Notice[];
  /** 已經跳出來過的則數；從主畫面再次鎖定時不用重跳。 */
  shown: number;
  onShown: (count: number) => void;
  onUnlock: () => void;
  onOpen: (notice: Notice) => void;
};

/** 開場的鎖定畫面：真實時間、陸續跳出的假訊息，往上滑或點一下就解鎖。 */
export default function LockScreen({ notices, shown, onShown, onUnlock, onOpen }: Props) {
  const now = useClock();
  const [leaving, setLeaving] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef({ y: 0, dy: 0, on: false, moved: false });
  const done = useRef(onUnlock); done.current = onUnlock;

  useEffect(() => {
    if (leaving || shown >= notices.length) return;
    const timer = window.setTimeout(() => onShown(shown + 1), shown ? 1700 : 900);
    return () => window.clearTimeout(timer);
  }, [shown, notices.length, leaving, onShown]);
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => done.current(), 340);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  const move = (y: number) => { if (box.current) box.current.style.transform = y ? `translateY(${y}px)` : ''; };
  const down = (e: PointerEvent) => { if (!leaving && e.button === 0) drag.current = { y: e.clientY, dy: 0, on: true, moved: false }; };
  const slide = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.dy = Math.min(0, e.clientY - d.y);
    // 真的開始滑才接管指標，否則會吃掉通知的點擊。
    if (!d.moved && d.dy < -8) { d.moved = true; box.current?.setPointerCapture(e.pointerId); box.current?.classList.add('dragging'); }
    if (d.moved) move(d.dy);
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    box.current?.classList.remove('dragging');
    move(0);
    if (d.moved && d.dy < -80 && e.type === 'pointerup') setLeaving(true);
  };

  return <div ref={box} className={`lock-screen ${leaving ? 'leaving' : ''}`} data-part={dayPart(now)} role="dialog" aria-label="鎖定畫面"
    onPointerDown={down} onPointerMove={slide} onPointerUp={up} onPointerCancel={up}
    onClickCapture={e => { if (drag.current.moved) { drag.current.moved = false; e.stopPropagation(); } }}>
    <Wallpaper part={dayPart(now)} big/>
    <div className="phone-status"><span/><StatusIcons/></div>
    <div className="lock-clock"><span>{dateText(now)}</span><time dateTime={clockText(now)}>{clockText(now)}</time></div>
    <div className="lock-notices" aria-live="polite">
      {notices.slice(0, shown).reverse().map(n => <button key={n.id} className="lock-notice" onClick={() => onOpen(n)}>
        <span className={n.who ? 'lock-face' : 'lock-app'}>{n.who ? <><Avatar person={n.who}/><i><AppIcon kind="chat"/></i></> : <AppIcon kind={n.app!}/>}</span>
        <span className="lock-words"><strong>{n.title}</strong><span>{n.text}</span></span>
        <small>現在</small>
      </button>)}
    </div>
    <button className="lock-open" onClick={() => setLeaving(true)}><ChevronUp size={22}/>向上滑動或點這裡解鎖</button>
  </div>;
}
