import { useRef, useState } from 'react';
import { Dices, ImagePlus, Plus, X } from 'lucide-react';
import type { CastPerson } from '../CastManager';
import { amounts, greetings, newPacket, randomPoll } from './mock';
import { savePhoto } from './photoStore';
import { PhotoView } from './RichBubble';
import { lastGreetings } from './mockLast';
import { moreGreetings } from './mockMore';
import { groupOf, sceneGroups, scenes } from './scenes';
import { voiceSeconds, type Live, type Photo, type RichKind, type RichMsg } from './types';

export const richTitles: Record<RichKind, string> = { photo: '照片', voice: '語音訊息', packet: '紅包', poll: '投票' };
export type RichDraft = { sender: string; text: string; time?: string; extra: Live };
type Props = {
  kind: RichKind; people: CastPerson[]; context: string;
  /** 有給就是編輯既有訊息。 */
  initial?: RichMsg;
  onSubmit: (draft: RichDraft) => void; onError: (text: string) => void;
};
const MAX_OPTIONS = 6;
const option = (text = '') => ({ id: crypto.randomUUID() as string, text, votes: [] as string[] });

/** 製作或編輯照片、語音、紅包、投票。 */
export default function RichComposer({ kind, people, context, initial, onSubmit, onError }: Props) {
  const old = initial?.extra;
  const [sender, setSender] = useState(initial?.sender ?? 'me');
  const [time, setTime] = useState(initial?.time ?? '');
  const [text, setText] = useState(initial?.text ?? (kind === 'packet' ? greetings[0] : ''));
  const [photo, setPhoto] = useState<Photo | undefined>(old?.type === 'photo' ? old : undefined);
  const [amount, setAmount] = useState(String(old?.type === 'packet' ? old.amount : 66));
  const [options, setOptions] = useState(() => old?.type === 'poll' ? old.options : [option(), option()]);
  const [group, setGroup] = useState(() => old?.type === 'photo' && old.scene ? groupOf(old.scene) : sceneGroups[0]);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const person = people.find(p => p.id === sender);
  const money = Math.floor(Number(amount));
  const filled = options.filter(o => o.text.trim());

  const upload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return onError('請選擇圖片檔案');
    setLoading(true);
    try { setPhoto(await savePhoto(file)); } catch { onError('無法讀取這張圖片，請換一張試試'); } finally { setLoading(false); }
  };
  const build = (): Live | undefined => {
    if (kind === 'photo') return photo;
    if (kind === 'voice') return text.trim() ? (old?.type === 'voice' ? old : { type: 'voice' }) : undefined;
    if (kind === 'packet') {
      if (!(money >= 1 && money <= 99999)) return undefined;
      // 金額和發送者都沒變時，保留已領取的紀錄
      return old?.type === 'packet' && old.amount === money && initial?.sender === sender ? old : newPacket(money, people.length);
    }
    return text.trim() && filled.length > 1 ? { type: 'poll', options: filled.map(o => ({ ...o, text: o.text.trim() })) } : undefined;
  };
  const ready = build();
  const submit = () => { const extra = build(); if (extra) onSubmit({ sender, text: text.trim(), ...(initial ? { time } : {}), extra }); };

  return <form className="rich-composer" onSubmit={e => { e.preventDefault(); submit(); }}>
    {kind === 'photo' && <>
      {photo && <div className="rich-composer-preview"><PhotoView photo={photo} person={person}/></div>}
      <button type="button" className="add-person" onClick={() => fileRef.current?.click()} disabled={loading}><ImagePlus size={17}/>{loading ? '處理中…' : '從裝置選一張照片'}</button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }}/>
      <span className="field-label">或選一張插圖照片</span>
      <div className="rich-groups">{sceneGroups.map(g => <button type="button" key={g} aria-pressed={group === g} className={group === g ? 'chosen' : ''} onClick={() => setGroup(g)}>{g}</button>)}</div>
      <div className="rich-scenes" key={group}>{scenes.filter(s => groupOf(s.id) === group && (s.id !== 'selfie' || person)).map(s => <button type="button" key={s.id} aria-label={s.label} aria-pressed={photo?.scene === s.id} className={photo?.scene === s.id ? 'chosen' : ''} onClick={() => setPhoto({ type: 'photo', scene: s.id })}><PhotoView photo={{ type: 'photo', scene: s.id }} person={person}/><span>{s.label}</span></button>)}</div>
      <label><span className="field-label">說明文字 <span>可以不填</span></span><input className="cast-input" value={text} maxLength={120} onChange={e => setText(e.target.value)} placeholder="例如：剛剛拍的"/></label>
    </>}
    {kind === 'voice' && <label><span className="field-label">語音內容 <span>約 {voiceSeconds(text)} 秒</span></span><textarea className="modal-textarea" value={text} maxLength={210} onChange={e => setText(e.target.value)} placeholder="打字就好，不會用到麥克風"/></label>}
    {kind === 'packet' && <>
      <label><span className="field-label">金額（虛構）</span><input className="cast-input" type="number" inputMode="numeric" min={1} max={99999} value={amount} onChange={e => setAmount(e.target.value)}/></label>
      <div className="cast-traits">{amounts.filter(a => a !== 6 && a !== 50).slice(0, 6).map(a => <button type="button" key={a} onClick={() => setAmount(String(a))}>{a} 元</button>)}</div>
      <label><span className="field-label">祝福語</span><input className="cast-input" value={text} maxLength={20} onChange={e => setText(e.target.value)} placeholder="例如：請你喝飲料"/></label>
      <div className="cast-traits"><button type="button" onClick={() => setText(t => { const xs = [...greetings, ...moreGreetings, ...lastGreetings].filter(x => x !== t); return xs[Math.floor(Math.random() * xs.length)]; })}><Dices size={15}/> 換一句</button></div>
    </>}
    {kind === 'poll' && <>
      <label><span className="field-label">題目</span><input className="cast-input" value={text} maxLength={40} onChange={e => setText(e.target.value)} placeholder="例如：這餐吃什麼？"/></label>
      <span className="field-label">選項</span>
      {options.map((o, i) => <div className="rich-option-edit" key={o.id}><input className="cast-input" aria-label={`選項 ${i + 1}`} value={o.text} maxLength={24} placeholder={`選項 ${i + 1}`} onChange={e => setOptions(xs => xs.map(x => x.id === o.id ? { ...x, text: e.target.value } : x))}/>{options.length > 2 && <button type="button" aria-label={`移除選項 ${i + 1}`} onClick={() => setOptions(xs => xs.filter(x => x.id !== o.id))}><X size={18}/></button>}</div>)}
      <div className="cast-traits">
        {options.length < MAX_OPTIONS && <button type="button" onClick={() => setOptions(xs => [...xs, option()])}><Plus size={15}/> 加選項</button>}
        <button type="button" onClick={() => { const idea = randomPoll(context); setText(idea.text); setOptions(idea.extra.options); }}><Dices size={15}/> 幫我出題</button>
      </div>
    </>}
    <div className="field-row">
      <label className="field"><span className="field-label">誰傳的</span><select value={sender} onChange={e => { setSender(e.target.value); if (e.target.value === 'me' && photo?.scene === 'selfie') setPhoto(undefined); }}>
        <option value="me">我</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        {initial && initial.sender !== 'me' && !people.some(p => p.id === initial.sender) && <option value={initial.sender}>已移除的角色</option>}
      </select></label>
      {initial && <label className="field"><span className="field-label">時間</span><input className="time-input" type="time" value={time} onChange={e => setTime(e.target.value)}/></label>}
    </div>
    <button className="primary-btn full-btn" disabled={!ready || loading}>{initial ? '儲存修改' : '傳送'}</button>
  </form>;
}
