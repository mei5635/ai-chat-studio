import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { Avatar } from './art';
import PersonalityQuiz from './PersonalityQuiz';
import type { QuizResult } from './personalityQuiz';

export type CastPerson = { id: string; name: string; emoji: string; bio: string; color: string };

const avatars = ['👩🏻', '🧑🏻', '👧🏻', '👦🏻', '🧔🏻', '👩🏻‍🦰', '🧑🏻‍💻', '👵🏻', '👴🏻', '🧙', '🧛', '🤖', '👽', '👻', '🐱', '🐶', '🦊', '🐰'];
const colors = ['#ffc2d1', '#ffd2c4', '#ffe2af', '#d9e9bd', '#c5e9d1', '#b8d8ff', '#c9d5f8', '#d7c5ff'];
const traits = ['活潑愛聊', '毒舌但心軟', '慢熟害羞', '冷面笑匠', '浪漫派', '理性可靠', '有點中二', '愛操心'];
const NAME_MAX = 12;
const BIO_MAX = 80;

/** 只取第一個完整的 Emoji（膚色、職業等組合字也算一個）。 */
const firstSymbol = (value: string) => {
  const parts = [...new Intl.Segmenter('zh-TW', { granularity: 'grapheme' }).segment(value.trim())];
  return parts[0]?.segment ?? '';
};
const blank = (): CastPerson => ({ id: crypto.randomUUID(), name: '', emoji: avatars[1], bio: '', color: colors[5] });

type Props = {
  people: CastPerson[];
  /** 開啟時直接編輯的角色；'new' 為新增角色，省略則顯示名單。 */
  initial?: string;
  messageCount: (id: string) => number;
  onSave: (person: CastPerson) => void;
  onRemove: (id: string, deleteMessages: boolean) => void;
  onClose: () => void;
};

export default function CastManager({ people, initial, messageCount, onSave, onRemove, onClose }: Props) {
  const find = (id?: string) => id === 'new' ? blank() : people.find(p => p.id === id);
  const [draft, setDraft] = useState<CastPerson | undefined>(() => find(initial));
  const [confirming, setConfirming] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const saved = draft && people.find(p => p.id === draft.id);
  const dirty = quiz || !!draft && (saved ? JSON.stringify(saved) !== JSON.stringify(draft) : !!(draft.name || draft.bio));
  const isLast = people.length <= 1;
  const count = draft ? messageCount(draft.id) : 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.isComposing && !dirty) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dirty, onClose]);

  const change = (part: Partial<CastPerson>) => setDraft(d => d && { ...d, ...part });
  const toList = () => { setDraft(undefined); setConfirming(false); setQuiz(false); };
  const fromQuiz = ({ name, emoji, bio, color }: QuizResult): CastPerson => ({ ...blank(), name, emoji, bio, color });
  const save = () => {
    if (!draft?.name.trim()) return;
    onSave({ ...draft, name: draft.name.trim(), bio: draft.bio.trim(), emoji: draft.emoji || avatars[1] });
    toList();
  };
  const remove = (deleteMessages: boolean) => { if (draft) onRemove(draft.id, deleteMessages); toList(); };
  const addTrait = (trait: string) => draft && !draft.bio.includes(trait) &&
    change({ bio: (draft.bio.trim() ? `${draft.bio.trim()}，${trait}` : trait).slice(0, BIO_MAX) });

  const title = quiz ? '角色個性小測驗' : !draft ? '角色成員' : saved ? '編輯角色' : '新增角色';
  const quizEntry = <button type="button" className="quiz-entry" onClick={() => { setDraft(undefined); setQuiz(true); }}><Sparkles size={17}/>用小測驗生成角色</button>;
  return <div className="modal-backdrop" onClick={() => { if (!dirty) onClose(); }}><div className="modal-card cast-modal" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
    <div className="modal-head"><div className="cast-title">{(draft || quiz) && <button onClick={toList} aria-label="回到角色名單"><ChevronLeft size={18}/></button>}<strong>{title}</strong></div><button onClick={onClose} aria-label="關閉"><X size={19}/></button></div>
    {quiz && <PersonalityQuiz onAdd={r => { onSave(fromQuiz(r)); toList(); }} onEdit={r => { setDraft(fromQuiz(r)); setQuiz(false); }}/>}
    {!draft && !quiz && <>
      <div className="cast-list">{people.map(p => <button key={p.id} className="cast-item" onClick={() => setDraft(p)}><span className="person-avatar"><Avatar person={p}/></span><span className="cast-text"><strong>{p.name}</strong><small>{p.bio || '還沒有設定個性'}</small></span><ChevronRight size={16}/></button>)}</div>
      <button className="add-person" onClick={() => setDraft(blank())}><Plus size={15}/> 新增角色</button>
      {quizEntry}
    </>}
    {draft && !confirming && <form onSubmit={e => { e.preventDefault(); save(); }}>
      {!saved && !dirty && quizEntry}
      <div className="cast-hero"><span className="person-avatar"><Avatar person={{ ...draft, emoji: draft.emoji || '？' }}/></span>
        <label><span className="field-label">名稱</span><input className="cast-input" value={draft.name} maxLength={NAME_MAX} placeholder="幫角色取個名字" onChange={e => change({ name: e.target.value })}/></label></div>
      <span className="field-label">頭像</span>
      <div className="cast-avatars">{avatars.map(a => <button type="button" key={a} aria-label={`頭像 ${a}`} aria-pressed={draft.emoji === a} className={draft.emoji === a ? 'chosen' : ''} onClick={() => change({ emoji: a })}><Avatar person={{ id: draft.id, name: '', emoji: a, color: 'transparent' }}/></button>)}
        <input aria-label="自訂 Emoji 頭像" placeholder="自訂" value={avatars.includes(draft.emoji) ? '' : draft.emoji} onChange={e => change({ emoji: firstSymbol(e.target.value) })}/></div>
      <div className="cast-colors">{colors.map(c => <button type="button" key={c} aria-label={`底色 ${c}`} aria-pressed={draft.color === c} className={draft.color === c ? 'chosen' : ''} style={{ background: c }} onClick={() => change({ color: c })}/>)}</div>
      <label><span className="field-label">個性</span><textarea className="modal-textarea" value={draft.bio} maxLength={BIO_MAX} placeholder="例如：嘴硬心軟，三句不離美食" onChange={e => change({ bio: e.target.value })}/></label>
      <div className="cast-traits">{traits.map(t => <button type="button" key={t} disabled={draft.bio.includes(t)} onClick={() => addTrait(t)}>{t}</button>)}</div>
      <button className="primary-btn full-btn" disabled={!draft.name.trim()}>{saved ? '儲存角色' : '加入聊天室'}</button>
      {saved && <button type="button" className="cast-remove" disabled={isLast} onClick={() => count ? setConfirming(true) : remove(false)}><Trash2 size={15}/>{isLast ? '至少要保留一位角色' : '移除角色'}</button>}
    </form>}
    {draft && confirming && <div className="cast-confirm">
      <p>「{saved?.name}」在這個聊天室有 {count} 則訊息，要怎麼處理？</p>
      <button className="primary-btn full-btn" onClick={() => remove(false)}>移除角色，保留訊息</button>
      <button className="cast-remove" onClick={() => remove(true)}><Trash2 size={15}/>連同訊息一起刪除</button>
      <button className="cast-cancel" onClick={() => setConfirming(false)}>取消</button>
    </div>}
  </div></div>;
}
