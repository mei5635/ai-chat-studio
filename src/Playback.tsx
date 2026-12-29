// 對話播放：像看短劇一樣，把整段對話一則一則放出來。畫面由 buildFrames 事先排好，
// 每一格只取決於位置，所以可以暫停、拖曳進度或改速度。
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronLeft, Pause, Play, RotateCcw, X } from 'lucide-react';
import { Avatar, ProjectAvatar, StatusIcons } from './art';
import type { CastPerson } from './CastManager';
import { unrecall, type RichMsg } from './rich/types';
import './playback.css';

type Frame<M> = {
  /** 已經完整顯示的訊息數量。 */ count: number;
  /** 最後一則的過渡樣子，例如還沒打開的紅包。 */ last?: M;
  typing?: string; draft?: string; ms: number;
};
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

export function buildFrames<M extends RichMsg>(messages: M[]): Frame<M>[] {
  const frames: Frame<M>[] = [{ count: 0, ms: 500 }];
  messages.forEach((m, i) => {
    const count = i + 1, extra = m.extra;
    const read = clamp(500 + m.text.length * 45, 800, 2600);
    if (m.sender === 'system') { frames.push({ count, ms: m.twist ? 2200 : clamp(500 + m.text.length * 60, 900, 5000) }); return; }
    const wasText = !extra || extra.type === 'recalled' && !extra.was;
    if (m.sender !== 'me') frames.push({ count: i, typing: m.sender, ms: extra?.type === 'photo' ? 900 : clamp(400 + m.text.length * 55, 700, 2200) });
    else if (wasText) frames.push({ count: i, draft: m.text, ms: clamp(300 + m.text.length * 80, 600, 2400) });
    else frames.push({ count: i, ms: 700 });

    if (extra?.type === 'recalled') {
      frames.push({ count, last: { ...m, extra: unrecall(m) }, ms: 1500 }, { count, ms: 1300 });
    } else if (extra?.type === 'packet') {
      extra.opened.forEach((_, n) => frames.push({ count, last: { ...m, extra: { ...extra, opened: extra.opened.slice(0, n) } }, ms: n ? 700 : 1300 }));
      frames.push({ count, ms: 1400 });
    } else if (extra?.type === 'poll') {
      const all = extra.options.flatMap(o => o.votes.map(by => ({ id: o.id, by })));
      all.forEach((_, n) => {
        const cast = all.slice(0, n);
        frames.push({ count, last: { ...m, extra: { ...extra, options: extra.options.map(o => ({ ...o, votes: cast.filter(v => v.id === o.id).map(v => v.by) })) } }, ms: n ? 600 : 1500 });
      });
      frames.push({ count, ms: 1600 });
    } else frames.push({ count, ms: extra?.type === 'photo' ? 1900 : read });
  });
  return frames;
}

const speeds = [['慢', .7], ['正常', 1], ['快', 1.8]] as const;
type Props<M> = {
  name: string; people: CastPerson[]; group: boolean; messages: M[];
  /** 和聊天室相同的背景與泡泡顏色。 */ chatStyle: CSSProperties; photo: boolean;
  personOf: (id: string) => CastPerson; renderMessage: (m: M) => ReactNode; onClose: () => void;
};

export default function Playback<M extends RichMsg>({ name, people, group, messages, chatStyle, photo, personOf, renderMessage, onClose }: Props<M>) {
  const frames = useMemo(() => buildFrames(messages), [messages]);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [controls, setControls] = useState(true);
  const area = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null);
  const frame = frames[Math.min(at, frames.length - 1)];
  const ended = at >= frames.length - 1, started = at > 0 || playing;

  useEffect(() => {
    if (!playing) return;
    if (ended) { setPlaying(false); setControls(true); return; }
    const t = window.setTimeout(() => setAt(at + 1), frame.ms / speed);
    return () => window.clearTimeout(t);
  }, [playing, at, speed, frame, ended]);
  // 播放中叫出的控制列，三秒沒動作就收起，錄影時畫面才乾淨。
  useEffect(() => {
    if (!playing || !controls) return;
    const t = window.setTimeout(() => setControls(false), 3000);
    return () => window.clearTimeout(t);
  }, [playing, controls, at === 0, speed]);
  useEffect(() => { area.current?.scrollTo({ top: area.current.scrollHeight, behavior: playing ? 'smooth' : 'auto' }); }, [at]);
  // 播放時不讓螢幕自動變暗；不支援的瀏覽器略過。
  useEffect(() => {
    if (!playing) return;
    let lock: { release: () => Promise<void> } | undefined, live = true;
    navigator.wakeLock?.request('screen').then(l => { if (live) lock = l; else void l.release(); }).catch(() => {});
    return () => { live = false; void lock?.release().catch(() => {}); };
  }, [playing]);

  const play = () => { if (ended) setAt(0); setPlaying(true); setControls(false); };
  const pause = () => { setPlaying(false); setControls(true); };
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = e => {
    if (e.key === 'Escape') onClose();
    if (e.key === ' ' && !(e.target as HTMLElement).closest?.('button, input')) { e.preventDefault(); if (playing) pause(); else play(); }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', on);
    root.current?.focus();
    return () => window.removeEventListener('keydown', on);
  }, []);

  const shown = messages.slice(0, frame.count);
  if (frame.last) shown[shown.length - 1] = frame.last;
  const typist = frame.typing ? personOf(frame.typing) : undefined;
  return <div className="playback" role="dialog" aria-modal="true" aria-label="對話播放" ref={root} tabIndex={-1}>
    <div className="playback-phone" onClick={() => { if (started && playing) setControls(c => !c); }}>
      <div className="playback-status">9:41<StatusIcons/></div>
      <div className="playback-top"><ChevronLeft size={22}/><div><ProjectAvatar people={people} group={group}/></div><strong>{name}</strong></div>
      <div className="chat-area playback-area" ref={area} data-photo={photo} style={chatStyle}>
        <div ref={el => el?.setAttribute('inert', '')}>{shown.map(renderMessage)}</div>
        {typist && <div className="typing-row"><span className="typing-avatar"><Avatar person={typist}/></span><div className="typing-bubble" aria-label={`${typist.name}正在輸入`}><i/><i/><i/></div></div>}
      </div>
      <div className="playback-input"><span>{frame.draft ? <Draft key={at} text={frame.draft} ms={frame.ms / speed * .85} running={playing}/> : <small>輸入訊息…</small>}</span></div>
    </div>
    {controls && <div className="playback-controls">
      {!started && <p>按下播放後，這排按鈕會自動收起來，方便螢幕錄影。點一下畫面就會再出現。</p>}
      <input type="range" aria-label="播放進度" min={0} max={frames.length - 1} value={at} onChange={e => { setPlaying(false); setAt(Number(e.target.value)); }}/>
      <div className="playback-buttons">
        <button onClick={onClose} aria-label="關閉播放"><X size={20}/></button>
        <button onClick={() => { setAt(0); setPlaying(true); setControls(false); }} aria-label="從頭播放"><RotateCcw size={19}/></button>
        <button className="playback-main" onClick={() => playing ? pause() : play()}>{playing ? <Pause size={20}/> : <Play size={20}/>}{playing ? '暫停' : ended ? '再播一次' : '播放'}</button>
        <div className="playback-speed" role="group" aria-label="播放速度">{speeds.map(([label, v]) => <button key={label} aria-pressed={speed === v} className={speed === v ? 'chosen' : ''} onClick={() => setSpeed(v)}>{label}</button>)}</div>
      </div>
    </div>}
  </div>;
}

/** 輸入列裡逐字打出來的文字。 */
function Draft({ text, ms, running }: { text: string; ms: number; running: boolean }) {
  const letters = useMemo(() => [...new Intl.Segmenter('zh-TW', { granularity: 'grapheme' }).segment(text)].map(s => s.segment), [text]);
  const [n, setN] = useState(1);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setN(x => Math.min(letters.length, x + 1)), Math.max(16, ms / letters.length));
    return () => window.clearInterval(t);
  }, [running, ms, letters]);
  return <>{letters.slice(0, n).join('')}<i className="playback-caret"/></>;
}
