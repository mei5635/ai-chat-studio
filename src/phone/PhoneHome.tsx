import { useRef, useState, type ReactNode } from 'react';
import { ChevronRight, WandSparkles } from 'lucide-react';
import { Avatar, HeroArt, StatusIcons } from '../art';
import { cardOf, dayKey, loadDraws } from '../daily/cards';
import { ago, loadFeed } from '../feed/store';
import { castPool } from '../people';
import { clockText, dateText, dayPart, useClock } from './clock';
import { AppIcon, Wallpaper, type IconKind } from './phoneArt';

export type AppLink = { kind: IconKind; label: string; badge?: number; open: () => void };
type Props = {
  apps: AppLink[];
  dock: AppLink[];
  recent: ReactNode;
  onOpen: (page: 'daily' | 'feed' | 'create' | 'saved') => void;
  /** 鎖定畫面蓋在上面時，主畫面不能被點到或讀到。 */
  lock?: ReactNode;
};

const Icon = ({ app }: { app: AppLink }) => <button className="app-icon" onClick={app.open}>
  <span className="app-tile"><AppIcon kind={app.kind}/></span>
  {!!app.badge && <em aria-label={`${app.badge} 則新通知`}>{app.badge}</em>}
  <span className="app-name">{app.label}</span>
</button>;

/** 首頁：像手機主畫面。第一頁是小工具和 App，第二頁是最近作品。 */
export default function PhoneHome({ apps, dock, recent, onOpen, lock }: Props) {
  const now = useClock();
  const [at, setAt] = useState(0);
  const pager = useRef<HTMLDivElement>(null);
  const draw = loadDraws().find(d => d.date === dayKey(now)), card = draw && cardOf(draw.cardId);
  const post = loadFeed().posts[0];
  const go = (i: number) => pager.current?.scrollTo({ left: i * pager.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  return <section className="home-page phone-home">
    <div className="phone-screen" {...(lock ? { inert: '' } : {})}>
      <Wallpaper part={dayPart(now)}/>
      <div className="phone-status"><b>{clockText(now)}</b><StatusIcons/></div>
      <div className="phone-pager" ref={pager} onScroll={e => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        <div className="phone-page" role="group" aria-label="主畫面第 1 頁">
          <div className="widgets">
            <button className="widget widget-daily" onClick={() => onOpen('daily')}>
              <span className="widget-date">{dateText(now)}</span>
              {card ? <span className="widget-face"><Avatar person={card}/></span> : <span className="widget-cards" aria-hidden="true"><i/><i/><i/></span>}
              <strong>{card ? card.name : '今天的卡還沒翻'}</strong><small>{card ? `今天${draw.event}` : '翻一張，看會遇見誰'}</small>
            </button>
            <button className="widget widget-feed" onClick={() => onOpen('feed')}>
              <span className="widget-who"><span className="widget-face small"><Avatar person={post?.who ?? castPool[2]}/></span><span>{post ? <><b>{post.who.name}</b><small>{ago(post.at, now.getTime())}</small></> : <b>動態牆</b>}</span></span>
              <span className="widget-post">{post?.text ?? '角色們正在發文，去看看大家今天過得怎樣'}</span>
            </button>
          </div>
          <div className="app-grid">{apps.map(a => <Icon key={a.kind} app={a}/>)}</div>
        </div>
        <div className="phone-page" role="group" aria-label="主畫面第 2 頁">
          <button className="widget widget-hero" onClick={() => onOpen('create')}><HeroArt/><span><strong>創造一段值得收藏的對話</strong><small><WandSparkles size={15}/> 開始 AI 創作</small></span></button>
          <div className="widget widget-recent">
            <div className="widget-head"><h2>最近作品</h2><button className="text-btn" onClick={() => onOpen('saved')}>查看全部 <ChevronRight size={15}/></button></div>
            {recent}
          </div>
        </div>
      </div>
      <div className="phone-dots">{['App', '最近作品'].map((name, i) => <button key={name} className={at === i ? 'on' : ''} aria-current={at === i} aria-label={`第 ${i + 1} 頁：${name}`} onClick={() => go(i)}><i/></button>)}</div>
      <nav className="phone-dock">{dock.map(a => <Icon key={a.kind} app={a}/>)}</nav>
    </div>
    {lock}
  </section>;
}
