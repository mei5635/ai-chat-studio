// 動態牆的存取與小工具。首頁也會用到，所以不放素材；素材和產生邏輯在 feed.ts，打開動態牆才下載。
import type { Person } from '../people';

export type Comment = { id: string; who: Person; text: string; at: number };
export type Post = { id: string; who: Person; text: string; scene?: string; at: number; likes: number; liked?: boolean; comments: Comment[] };
/** used 記錄用過的素材，新的貼文會先挑沒看過的。 */
export type Feed = { posts: Post[]; used: string[]; updated: number };
export type Room = { name: string; people: Person[]; messages: unknown[] };

const KEY = 'acs-feed', MINUTE = 60_000;
export const me: Person = { id: 'me', name: '我', emoji: '🙂', bio: '', color: '#ffdb4d' };

export function loadFeed(): Feed {
  try {
    const f = JSON.parse(localStorage.getItem(KEY) || 'null') as Feed | null;
    if (f && Array.isArray(f.posts) && Array.isArray(f.used)) return { posts: f.posts, used: f.used, updated: Number(f.updated) || 0 };
  } catch { /* 讀不到就從空的動態牆開始 */ }
  return { posts: [], used: [], updated: 0 };
}
export function saveFeed(feed: Feed): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(feed)); return true; } catch { return false; }
}

const openers = ['你是看到我那則動態才來的吧？', '嗨，你也看到那則貼文了？', '我就知道會有人來問。', '那則動態只寫了一半，另一半我只跟你說。', '你來得正好，留言區太吵了，這裡比較好聊。', '欸，你按讚了嗎？沒按也沒關係，先坐。', '我剛發完就有點後悔，還好來的是你。', '留言區那些人都不懂，你評評理。'];
export const chatOpener = () => openers[Math.floor(Math.random() * openers.length)];

export function ago(at: number, now = Date.now()): string {
  const m = Math.floor((now - at) / MINUTE);
  if (m < 1) return '剛剛';
  if (m < 60) return `${m} 分鐘前`;
  if (m < 24 * 60) return `${Math.floor(m / 60)} 小時前`;
  return m < 7 * 24 * 60 ? `${Math.floor(m / 1440)} 天前` : new Date(at).toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric' });
}
