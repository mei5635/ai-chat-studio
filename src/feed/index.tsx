// 動態牆的素材很多，另外打包：首頁先開好，再趁空檔下載，手機打開網站不會變慢。
import { lazy, Suspense, type ComponentProps } from 'react';
import type FeedPage from './FeedPage';

const load = () => import('./FeedPage');
// 沒有網路，或網站剛更新、舊檔案已經不在時，請使用者重新整理。
const Missing = () => <div className="empty-state"><strong>動態牆暫時打不開</strong><span>請檢查網路，再重新整理一次。你的貼文都還在。</span><button className="primary-btn" onClick={() => location.reload()}>重新整理</button></div>;
const Page = lazy(() => load().catch(() => ({ default: Missing as unknown as typeof FeedPage })));

if (typeof window !== 'undefined') window.setTimeout(() => { load().catch(() => { /* 打開動態牆時會再試一次 */ }); }, 1500);

export default function LazyFeed(props: ComponentProps<typeof FeedPage>) {
  return <Suspense fallback={<div className="empty-state" role="status"><span>正在打開動態牆…</span></div>}><Page {...props}/></Suspense>;
}
