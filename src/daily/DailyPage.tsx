import { useEffect, useState } from 'react';
import { MessageCircle, Sparkles, Target, X } from 'lucide-react';
import { Avatar, PageHeading } from '../art';
import { cardOf, cards, dayKey, drawCard, loadDraws, saveDraws, type Card, type Draw } from './cards';

export type DailyMode = 'chat' | 'story';
type Props = {
  /** 建立聊天室並回傳它的 id。 */
  onStart: (draw: Draw, card: Card, mode: DailyMode) => string;
  onOpen: (projectId: string) => void;
  hasProject: (projectId: string) => boolean;
  notify: (text: string) => void;
};

/** 每日抽卡：每天翻一張，抽到今天的角色和情境。 */
export default function DailyPage({ onStart, onOpen, hasProject, notify }: Props) {
  const [draws, setDraws] = useState<Draw[]>(loadDraws);
  const [now, setNow] = useState(() => new Date());
  const [fresh, setFresh] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [album, setAlbum] = useState<Draw>();
  const today = dayKey(now);
  const draw = draws.find(d => d.date === today);
  const owned = new Set(draws.map(d => d.cardId));

  // 先列出遇見過的角色，再補幾個還沒翻開的；完整圖鑑按編號排。
  const numbered = cards.map((c, i) => ({ c, i }));
  const met = numbered.filter(x => owned.has(x.c.id));
  const shown = showAll ? numbered : [...met, ...numbered.filter(x => !owned.has(x.c.id)).slice(0, Math.max(4, 12 - met.length))];

  useEffect(() => { window.scrollTo(0, 0); }, []);
  // 頁面開著過了午夜，或隔天才切回來，都要換成新的一天。
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = window.setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);

  const save = (next: Draw[]) => { setDraws(next); if (!saveDraws(next)) notify('裝置儲存空間不足，抽卡紀錄沒有存到'); };
  const flip = () => {
    // 重讀一次，避免同時開兩個分頁時重複抽。
    const latest = loadDraws(), date = dayKey();
    setNow(new Date());
    if (latest.some(d => d.date === date)) { setDraws(latest); return; }
    save([drawCard(latest, date), ...latest]);
    setFresh(true);
    window.scrollTo({ top: 0 });
  };
  const start = (d: Draw, mode: DailyMode) => {
    const projectId = onStart(d, cardOf(d.cardId)!, mode);
    save(draws.map(x => x.date === d.date ? { ...x, projectId } : x));
  };
  const actions = (d: Draw) => <div className="daily-actions">
    {d.projectId && hasProject(d.projectId)
      ? <button className="primary-btn" onClick={() => onOpen(d.projectId!)}><MessageCircle size={17}/>繼續聊天</button>
      : <button className="primary-btn" onClick={() => start(d, 'chat')}><MessageCircle size={17}/>一鍵開聊</button>}
    <button className="soft-btn" onClick={() => start(d, 'story')}><Sparkles size={17}/>生成完整故事</button>
  </div>;

  const left = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
  const hours = Math.floor(left / 3_600_000), minutes = Math.ceil(left % 3_600_000 / 60_000);

  return <section className="daily-page">
    <PageHeading kind="daily" title="每日抽卡" text="每天翻一張，遇見今天的角色和情境。"/>
    {draw
      ? <div className="daily-today">
        <CardFace key={draw.date} draw={draw} flipping={fresh}/>
        {actions(draw)}
        <p className="daily-next">午夜換新卡，還有 {hours > 0 && `${hours} 小時 `}{minutes} 分鐘</p>
      </div>
      : <div className="daily-pick">
        <h2>選一張翻開吧</h2>
        <div className="daily-deck">{[1, 2, 3].map(n => <button key={n} onClick={flip} aria-label={`翻開第 ${n} 張卡`}><CardBack/></button>)}</div>
      </div>}
    <div className="section-head"><div><h2>角色圖鑑</h2><span>已遇見 {owned.size}／{cards.length} 位，點頭像可以再聊一次</span></div></div>
    <div className="album">{shown.map(({ c, i }) => owned.has(c.id)
      ? <button key={c.id} onClick={() => setAlbum(draws.find(d => d.cardId === c.id))}><span><Avatar person={c}/></span><strong>{c.name}</strong></button>
      : <div key={c.id} className="unknown"><span aria-hidden="true">?</span><small>No. {i + 1}</small></div>)}</div>
    {(showAll || shown.length < cards.length) && <button className="album-more" onClick={() => setShowAll(!showAll)}>{showAll ? '收合圖鑑' : `看完整圖鑑（${cards.length} 位）`}</button>}
    {album && <div className="modal-backdrop" onClick={() => setAlbum(undefined)}><div className="modal-card" role="dialog" aria-label="角色卡片" onClick={e => e.stopPropagation()}>
      <div className="modal-head"><strong>{album.date.replaceAll('-', '/')} 抽到</strong><button onClick={() => setAlbum(undefined)} aria-label="關閉"><X size={19}/></button></div>
      <CardFace draw={album}/>{actions(album)}
    </div></div>}
  </section>;
}

function CardFace({ draw, flipping = false }: { draw: Draw; flipping?: boolean }) {
  const card = cardOf(draw.cardId)!;
  return <div className={`daily-card ${flipping ? 'flipping' : ''}`}>
    <div className="card-front">
      <div className="card-top" style={{ background: card.color }}>
        <small>No. {cards.indexOf(card) + 1}</small>{card.rare && <em>稀有角色</em>}
        <span className="card-avatar"><Avatar person={{ ...card, color: '#ffffff' }}/></span>
        <svg viewBox="0 0 390 26" preserveAspectRatio="none" fill="currentColor" aria-hidden="true"><path d="M0 14c65-20 130 14 195 8s130-24 195-6v10H0z"/></svg>
      </div>
      <div className="card-text">
        <h2>{card.name}</h2><small>{card.title}</small>
        <p className="card-hello">「{card.hello}」</p>
        <div className="card-scene"><small>今日情境</small><p>{draw.place}，你和{card.name}{draw.event}</p></div>
        <div className="card-challenge"><Target size={18}/><p><small>今日小挑戰</small>{draw.challenge}</p></div>
      </div>
    </div>
    {flipping && <div className="card-flip-back" aria-hidden="true"><CardBack/></div>}
  </div>;
}

/** 卡片背面：海浪、圓點和一隻小魚。 */
function CardBack() {
  return <svg className="card-back" viewBox="0 0 120 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="120" height="170" fill="#007A85"/>
    <g fill="#ffffff" opacity=".22">{Array.from({ length: 28 }, (_, i) => <circle key={i} cx={10 + i % 6 * 20 + (Math.floor(i / 6) % 2) * 10} cy={12 + Math.floor(i / 6) * 16} r="3"/>)}</g>
    <circle cx="60" cy="78" r="33" fill="#FFDB4D"/>
    <g transform="translate(60 78)"><path fill="#FF7D78" d="M-20 0c7-15 25-15 32-3 4-1 7-5 9-9 3 7 2 17 0 24-2-4-5-8-9-9-7 12-25 12-32-3z"/><circle cx="-9" cy="-3" r="2.600" fill="#22354A"/></g>
    <path fill="#A8E1EF" d="M0 126c10-7 20-7 30 0s20 7 30 0 20-7 30 0 20 7 30 0v44H0z"/>
    <path fill="#FFC7D6" d="M0 146c10-7 20-7 30 0s20 7 30 0 20-7 30 0 20 7 30 0v24H0z"/>
  </svg>;
}
