import { useEffect, useRef, useState } from 'react';
import { ChartBar, Captions, Pause, Play } from 'lucide-react';
import type { CastPerson } from '../CastManager';
import { usePhoto } from './photoStore';
import { ScenePicture } from './scenes';
import { openPacket, voiceSeconds, vote, type Extra, type Packet, type Photo, type Poll, type RichMsg, type Voice } from './types';

type Props = {
  message: RichMsg; person: CastPerson; people: CastPerson[];
  onMenu: () => void;
  /** 打開紅包、投票、收起逐字稿時，把改好的內容交回去。 */
  onChange: (extra: Extra) => void;
};

/** 照片、語音、紅包、投票的泡泡。點內容開選單，裡面的按鈕各有自己的動作。 */
export default function RichBubble(props: Props) {
  const extra = props.message.extra;
  switch (extra?.type) {
    case 'photo': return <PhotoBubble {...props} photo={extra}/>;
    case 'voice': return <VoiceBubble {...props} voice={extra}/>;
    case 'packet': return <PacketBubble {...props} packet={extra}/>;
    case 'poll': return <PollBubble {...props} poll={extra}/>;
    default: return null;
  }
}

function PhotoBubble({ message, person, photo, onMenu }: Props & { photo: Photo }) {
  return <div className="rich-photo">
    <button className="rich-photo-frame" onClick={onMenu} title="照片操作"><PhotoView photo={photo} person={person}/></button>
    {message.text && <button className="message-bubble" onClick={onMenu} title="訊息操作">{message.text}</button>}
  </div>;
}
export function PhotoView({ photo, person }: { photo: Photo; person?: CastPerson }) {
  const src = usePhoto(photo);
  if (photo.scene) return <ScenePicture id={photo.scene} person={person}/>;
  if (src) return <img src={src} width={photo.w} height={photo.h} alt="傳送的照片"/>;
  return <span className="rich-photo-missing" style={{ height: photo.w && photo.h ? Math.min(320, 230 * photo.h / photo.w) : undefined }}>{src === undefined ? '照片讀取中…' : '這台裝置找不到這張照片'}</span>;
}

// ── 語音 ──
let stopOther: (() => void) | undefined; // 一次只播一則
/** 只用裝置內建的中文語音朗讀，避免把內容送到網路上；沒有的話就只播動畫。 */
function speak(text: string, seed: string) {
  const synth = window.speechSynthesis;
  const voices = synth?.getVoices().filter(v => v.localService && /^(zh|cmn)/i.test(v.lang)) ?? [];
  const voice = voices.find(v => /TW|Hant/i.test(v.lang)) ?? voices[0];
  if (!voice) return;
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice; line.lang = voice.lang;
  line.pitch = 0.8 + ([...seed].reduce((n, c) => n + c.charCodeAt(0), 0) % 6) / 10;
  synth.cancel(); synth.speak(line);
}
const wave = (id: string) => Array.from({ length: 22 }, (_, i) => 5 + ((id.charCodeAt(i % id.length) * (i + 3)) % 18));

function VoiceBubble({ message, voice, onMenu, onChange }: Props & { voice: Voice }) {
  const [at, setAt] = useState<number | null>(null);
  const timer = useRef<number>();
  const total = voiceSeconds(message.text);
  const stop = () => { window.clearInterval(timer.current); window.speechSynthesis?.cancel(); setAt(null); if (stopOther === stop) stopOther = undefined; };
  const latest = useRef(stop); latest.current = stop;
  useEffect(() => () => { if (timer.current) { window.clearInterval(timer.current); window.speechSynthesis?.cancel(); } }, []);
  const play = () => {
    if (at !== null) return latest.current();
    stopOther?.();
    const mine = () => latest.current();
    stopOther = mine;
    const start = Date.now();
    speak(message.text, message.sender);
    setAt(0);
    timer.current = window.setInterval(() => {
      const passed = (Date.now() - start) / 1000;
      if (passed >= total) { mine(); if (stopOther === mine) stopOther = undefined; } else setAt(passed);
    }, 100);
  };
  const bars = wave(message.id);
  return <div className="message-bubble rich-voice">
    <div className="rich-voice-row">
      <button className="rich-round" onClick={play} aria-label={at === null ? '播放語音' : '停止播放'}>{at === null ? <Play size={17}/> : <Pause size={17}/>}</button>
      <button className="rich-wave" onClick={onMenu} title="語音操作">{bars.map((h, i) => <i key={i} style={{ height: h, opacity: at === null || i / bars.length <= at / total ? 1 : .35 }}/>)}<span>0:{String(at === null ? total : Math.floor(at)).padStart(2, '0')}</span></button>
      <button className="rich-round plain" onClick={() => onChange({ ...voice, hideText: !voice.hideText })} aria-label={voice.hideText ? '顯示文字' : '隱藏文字'} aria-pressed={!voice.hideText}><Captions size={18}/></button>
    </div>
    {!voice.hideText && <button className="rich-transcript" onClick={onMenu}>{message.text}</button>}
  </div>;
}

// ── 紅包 ──
const nameOf = (id: string, people: CastPerson[]) => id === 'me' ? '我' : people.find(p => p.id === id)?.name;
function PacketBubble({ message, packet, people, onMenu, onChange }: Props & { packet: Packet }) {
  const mine = packet.opened.find(o => o.by === 'me');
  const left = packet.count - packet.opened.length;
  const best = packet.count > 1 && !left ? Math.max(...packet.opened.map(o => o.amount)) : 0;
  return <div className="rich-packet">
    <button className="rich-packet-head" onClick={onMenu} title="紅包操作">
      <svg viewBox="0 0 44 52" aria-hidden="true"><rect width="44" height="52" rx="6" fill="#d9483b"/><path fill="#b8382d" d="M0 6a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v10C32 26 12 26 0 16z"/><circle cx="22" cy="23" r="8" fill="#ffdb4d"/><path d="M22 18.500v9M18 23h8" stroke="#d9483b" strokeWidth="2.400"/></svg>
      <span><strong>{message.text || '紅包'}</strong><small>{mine ? `你領到 ${mine.amount} 元` : left ? message.sender === 'me' ? '等待對方領取' : '有一個紅包等你打開' : '已經領完了'}</small></span>
    </button>
    {message.sender !== 'me' && !mine && left > 0 && <button className="rich-open" onClick={() => onChange(openPacket(packet, 'me'))}>打開紅包</button>}
    {packet.opened.length > 0 && <ul>{packet.opened.map(o => <li key={o.by}><span>{nameOf(o.by, people) ?? '已離開的成員'}{o.amount === best && <em>手氣最佳</em>}</span><b>{o.amount} 元</b></li>)}</ul>}
  </div>;
}

// ── 投票 ──
function PollBubble({ message, poll, people, onMenu, onChange }: Props & { poll: Poll }) {
  const votes = (ids: string[]) => ids.map(id => nameOf(id, people)).filter(Boolean) as string[];
  const total = poll.options.reduce((n, o) => n + votes(o.votes).length, 0);
  return <div className="rich-poll">
    <button className="rich-poll-head" onClick={onMenu} title="投票操作"><small><ChartBar size={14}/>投票</small><strong>{message.text}</strong></button>
    {poll.options.map(o => {
      const names = votes(o.votes), chosen = o.votes.includes('me');
      return <button key={o.id} className={`rich-option ${chosen ? 'chosen' : ''}`} aria-pressed={chosen} onClick={() => onChange(vote(poll, o.id, 'me'))}>
        <i style={{ width: `${total ? names.length / total * 100 : 0}%` }}/>
        <span><b>{o.text}</b><em>{names.length} 票</em></span>
        {names.length > 0 && <small>{names.join('、')}</small>}
      </button>;
    })}
    <small className="rich-poll-foot">{total ? `共 ${total} 票，點選項可以投票或取消` : '點選項投票'}</small>
  </div>;
}
