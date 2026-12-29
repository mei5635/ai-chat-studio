import { useEffect, useState } from 'react';
import { Heart, MessageCircle, RefreshCw, Send, Trash2 } from 'lucide-react';
import { Avatar, PageHeading } from '../art';
import { catchUp, refresh, removeComment, removePost, toggleLike, writeComment, writePost } from './feed';
import { ago, loadFeed, me, saveFeed, type Feed, type Post, type Room } from './store';
import Scene from './scenes';

type Props = { rooms: Room[]; onChat: (post: Post) => void; notify: (text: string) => void };

/** 角色動態牆：角色發短貼文、互相留言，使用者也能按讚、留言和發文。 */
export default function FeedPage({ rooms, onChat, notify }: Props) {
  const [feed, setFeed] = useState<Feed>(() => catchUp(loadFeed(), rooms));
  const [text, setText] = useState('');
  const [now, setNow] = useState(Date.now);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => { if (!saveFeed(feed)) notify('裝置儲存空間不足，動態牆的變更沒有存到'); }, [feed]);
  // 還沒到時間的留言先顯示「正在留言」，時間到了再出現。
  useEffect(() => {
    const upcoming = feed.posts.flatMap(p => p.comments).map(c => c.at).filter(at => at > now);
    const wait = upcoming.length ? Math.max(50, Math.min(...upcoming) - Date.now()) : 60_000;
    const timer = window.setTimeout(() => setNow(Date.now()), wait);
    return () => clearTimeout(timer);
  }, [feed, now]);
  const update = (fn: (f: Feed) => Feed) => { setFeed(fn); setNow(Date.now()); };

  const publish = () => {
    const body = text.trim();
    if (!body) return;
    update(f => writePost(f, rooms, body));
    setText('');
  };

  return <section className="feed-page">
    <PageHeading kind="feed" title="角色動態牆" text="看看角色們今天在忙什麼，也可以留言一起吐槽。"/>
    <div className="feed-column">
      <div className="feed-write">
        <span className="feed-avatar"><Avatar person={me}/></span>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={2} maxLength={200} placeholder="發一則動態，看誰會來留言…" aria-label="動態內容"/>
        <button className="primary-btn" onClick={publish} disabled={!text.trim()}>發布</button>
      </div>
      <button className="feed-refresh" onClick={() => { update(f => refresh(f, rooms)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><RefreshCw size={17}/>看新動態</button>
      {feed.posts.map(p => <PostCard key={p.id} post={p} now={now}
        onLike={() => update(f => toggleLike(f, p.id))}
        onComment={body => update(f => writeComment(f, rooms, p.id, body))}
        onRemove={() => { update(f => removePost(f, p.id)); notify('貼文已刪除'); }}
        onRemoveComment={id => update(f => removeComment(f, p.id, id))}
        onChat={() => onChat(p)}/>)}
      {!feed.posts.length && <div className="empty-state"><strong>動態牆空空的</strong><span>按「看新動態」，角色們就會開始發文。</span></div>}
    </div>
  </section>;
}

type CardProps = { post: Post; now: number; onLike: () => void; onComment: (text: string) => void; onRemove: () => void; onRemoveComment: (id: string) => void; onChat: () => void };
function PostCard({ post, now, onLike, onComment, onRemove, onRemoveComment, onChat }: CardProps) {
  const [text, setText] = useState('');
  const mine = post.who.id === me.id;
  const shown = post.comments.filter(c => c.at <= now);
  const next = post.comments.find(c => c.at > now);
  const send = () => { const body = text.trim(); if (body && !next) { onComment(body); setText(''); } };

  return <article className="post">
    <header><span className="feed-avatar"><Avatar person={post.who}/></span><div><strong>{post.who.name}</strong><small>{ago(post.at, now)}</small></div><button className="icon-button" onClick={onRemove} title="刪除貼文" aria-label="刪除貼文"><Trash2 size={17}/></button></header>
    <p>{post.text}</p>
    {post.scene && <Scene name={post.scene}/>}
    <div className="post-actions">
      <button className={post.liked ? 'liked' : ''} aria-pressed={!!post.liked} onClick={onLike}><Heart size={18} fill={post.liked ? 'currentColor' : 'none'}/>{post.likes + (post.liked ? 1 : 0)} 個讚</button>
      {!mine && <button onClick={onChat}><MessageCircle size={18}/>私訊聊聊</button>}
    </div>
    <div className="post-comments" aria-live="polite">
      {shown.map(c => <div className="comment" key={c.id}><span className="comment-avatar"><Avatar person={c.who}/></span><div className={c.who.id === post.who.id ? 'by-author' : ''}><strong>{c.who.name}{c.who.id === post.who.id && <em>作者</em>}</strong><span>{c.text}</span></div>{c.who.id === me.id && <button onClick={() => onRemoveComment(c.id)} title="刪除留言" aria-label="刪除留言"><Trash2 size={15}/></button>}</div>)}
      {next && <small className="comment-typing">{next.who.name}正在留言…</small>}
      <div className="comment-write"><input value={text} maxLength={120} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} placeholder="留言…" aria-label={`回覆${post.who.name}`}/><button onClick={send} disabled={!text.trim() || !!next} title="送出留言" aria-label="送出留言"><Send size={17}/></button></div>
    </div>
  </article>;
}
