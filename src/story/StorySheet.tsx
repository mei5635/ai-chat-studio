import { useState } from 'react';
import { Check, ChevronRight, Heart, Lock, MessageCircleHeart, Shuffle, X } from 'lucide-react';
import { Avatar } from '../art';
import { bondName, bondOf, endingsOf, likedTones, secretLevels, stories, suits, type Story } from './engine';
import { useStoryLibrary } from './library';
import { readLog } from './log';

type Person = { id: string; name: string; emoji: string; bio: string; color: string };
type Props = {
  people: Person[]; kind?: string; bonds?: Record<string, number>; initial?: string;
  /** 正在進行的劇情；有的話要先演完或結束才能開新的 */
  current?: Story; busy: boolean;
  secrets: (person: string) => Story[];
  seen: (person: string, story: string) => boolean;
  onStart: (story: string | undefined, person: string) => void; onStop: () => void; onClose: () => void;
};

type Filter = '適合這裡' | '沒玩過' | '收集中' | '全部';

export default function StorySheet({ people, kind, bonds, initial, current, busy, secrets, seen, onStart, onStop, onClose }: Props) {
  const [who, setWho] = useState(initial ?? people[0].id);
  const [log] = useState(readLog);
  const [filter, setFilter] = useState<Filter>('適合這裡');
  const person = people.find(p => p.id === who) ?? people[0];
  const bond = bondOf(bonds, person.id);
  const library = useStoryLibrary();
  const locked = !!current || busy;
  const mine = secrets(person.id);
  // 還沒解鎖的每個門檻只列一行，寫上有幾段，名單才不會太長。
  const shown = mine.filter((s, i) => bond >= s.level! || mine.findIndex(x => x.level === s.level) === i);
  const got = (s: Story) => log[s.id]?.length ?? 0;
  const list = stories.filter(s => filter === '全部' || (filter === '適合這裡' ? suits(s, kind) : filter === '沒玩過' ? !got(s) : got(s) > 0 && got(s) < endingsOf(s).length));
  const found = stories.reduce((n, s) => n + (log[s.id]?.length ?? 0), 0);
  const total = stories.reduce((n, s) => n + endingsOf(s).length, 0);

  return <div className="modal-backdrop" onClick={onClose}><div className="modal-card story-sheet" role="dialog" aria-label="劇情和好感度" onClick={e => e.stopPropagation()}>
    <div className="modal-head"><strong>劇情和好感度</strong><button onClick={onClose} aria-label="關閉"><X size={19}/></button></div>
    {people.length > 1 && <div className="story-people">{people.map(p => <button key={p.id} className={p.id === person.id ? 'chosen' : ''} aria-pressed={p.id === person.id} onClick={() => setWho(p.id)}><span className="bond-face"><Avatar person={p}/></span>{p.name}</button>)}</div>}
    <div className="bond-panel">
      <div className="bond-panel-head"><span className="bond-panel-face"><Avatar person={person}/></span><div><strong>{person.name}</strong><small>{bondName(bond)}</small></div><b><Heart size={20} fill="currentColor"/>{bond}</b></div>
      <div className="bond-meter"><i style={{ width: `${bond}%` }}/>{secretLevels.map(n => <u key={n} style={{ left: `${n}%` }} className={bond >= n ? 'reached' : ''}/>)}</div>
      <p>特別喜歡{likedTones(person).join('、')}的回覆，選中會多加 3 分。</p>
    </div>
    {current && <div className="story-current"><span>正在進行「{current.title}」</span><button onClick={onStop}>結束這段</button></div>}

    <h3>隱藏劇情</h3>
    <div className="story-list">{shown.map(s => bond >= s.level!
      ? <button key={s.id} disabled={locked} onClick={() => onStart(s.id, person.id)}><span className="story-icon secret"><MessageCircleHeart size={20}/></span><span><strong>{s.title}</strong><small>{seen(person.id, s.id) ? '看過了，可以再看一次' : `${person.name}想跟你說的話`}</small></span>{seen(person.id, s.id) ? <Check size={18}/> : <ChevronRight size={18}/>}</button>
      : <div key={s.id} className="locked"><span className="story-icon"><Lock size={18}/></span><span><strong>還有 {mine.filter(x => x.level === s.level).length} 段沒解鎖</strong><small>好感度到 {s.level}，{person.name}就會告訴你</small></span></div>)}</div>

    <h3>分岔劇情 <small>結局收集 {found}／{total}</small></h3>
    <button className="primary-btn full-btn story-random" disabled={locked} onClick={() => onStart(undefined, person.id)}><Shuffle size={17}/>隨機來一段</button>
    <div className="story-filter">{(['適合這裡', '沒玩過', '收集中', '全部'] as Filter[]).map(f => <button key={f} className={f === filter ? 'chosen' : ''} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}</div>
    {!list.length && <p className="rewind-note">{filter === '收集中' ? '玩過但還有其他結局的故事會出現在這裡。' : '每個故事都玩過了，去收集其他結局吧。'}</p>}
    <div className="story-list">{list.map(s => {
      const n = got(s), all = endingsOf(s).length;
      return <button key={s.id} disabled={locked} onClick={() => onStart(s.id, person.id)}><span className="story-icon">{s.icon}</span><span><strong>{s.title}</strong><small>{s.intro.replace('{A}', person.name)}</small></span><em className={n === all ? 'full' : ''}>{n}／{all}</em></button>;
    })}</div>
    {library !== 'ready' && <p className="rewind-note">{library === 'loading' ? '更多故事載入中…' : '目前只有一部分故事，連上網路後會自動補齊。'}</p>}
  </div></div>;
}
