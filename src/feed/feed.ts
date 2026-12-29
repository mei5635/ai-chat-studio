// 動態牆的產生邏輯（純本機，不連網）。這個檔案帶著全部素材，只給動態牆頁面用；其他畫面請用 store.ts。
import { castPool, neighbors, type Person } from '../people';
import { cardOf, loadDraws, toPerson } from '../daily/cards';
import { normalize, pickSpeaker, traitsOf } from '../dialogue';
import { posts as postText, roomPosts as roomText } from './posts';
import { postsMore, roomPostsMore } from './postsMore';
import { postsMostA } from './postsMostA';
import { postsMostB } from './postsMostB';
import { postsMostC } from './postsMostC';
import { postsMostD } from './postsMostD';
import { postsMostE } from './postsMostE';
import { postsMostF } from './postsMostF';
import { roomPostsMost } from './roomPostsMost';
import { me, type Feed, type Post, type Room } from './store';
import { onComment, onPost } from './replies';

const MAX_POSTS = 60;
const MINUTE = 60_000, HOUR = 60 * MINUTE;

const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(xs: readonly T[]): T => xs[rand(xs.length)];
const shuffle = <T,>(xs: readonly T[]): T[] => xs.map(x => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);

// ── 素材 ──
type Template = { key: string; trait: string; scene: string; text: string; replies: { role: string; text: string }[] };
const parse = (block: string): Template[] => block.trim().split('\n').map(row => {
  const [head, talk] = row.split(' > ');
  const [trait, scene, ...text] = head.split('|');
  const body = text.join('|');
  return { key: body.slice(0, 14), trait, scene, text: body, replies: talk.split(' / ').map(t => ({ role: t[0], text: t.slice(2).trim() })) };
});
const templates = [postText, postsMore, postsMostA, postsMostB, postsMostC, postsMostD, postsMostE, postsMostF].flatMap(parse);
const roomTemplates = [roomText, roomPostsMore, roomPostsMost].flatMap(parse);
const vary = (s: string) => s.replace(/\[([^\]]+)\]/g, (_, options: string) => pick(options.split('|')));

/** 會出現在動態牆的角色：聊天室裡的角色優先（用最新的設定），再加上抽到的卡片、內建角色和常駐角色。 */
export function castOf(rooms: Room[]): Person[] {
  const drawn = loadDraws().map(d => cardOf(d.cardId)!).map(toPerson);
  const seen = new Set<string>();
  return [...rooms.flatMap(r => r.people), ...drawn, ...castPool, ...neighbors].filter(p => {
    if (seen.has(p.id) || seen.has(p.name)) return false;
    seen.add(p.id); seen.add(p.name);
    return true;
  });
}

function makePost(feed: Feed, rooms: Room[], at: number, live: boolean): { post: Post; key: string } {
  const everyone = castOf(rooms);
  const recentAuthors = feed.posts.slice(0, 4).map(p => p.who.id);
  // 只提名稱完整、真的聊過的聊天室；16 字是自動命名的上限，代表名稱可能被截斷。
  const chatted = rooms.filter(r => r.messages.length > 6 && r.name.length < 16);
  const room = chatted.length && Math.random() < .15 ? pick(chatted) : undefined;
  const usedAt = (key: string) => feed.used.lastIndexOf(key);
  const canPost = (t: Template) => everyone.some(p => !recentAuthors.includes(p.id) && (t.trait === '*' || traitsOf(p.bio).some(x => x.id === t.trait)));

  let options = room ? roomTemplates.filter(t => usedAt(t.key + room.name) < 0) : [];
  const fromRoom = options.length > 0;
  if (!fromRoom) options = templates.filter(canPost);
  const fresh = options.filter(t => usedAt(t.key) < 0);
  // 全部看過一輪之後，從最久沒出現的那批裡挑。
  const t = pick(fresh.length ? fresh : [...options].sort((a, b) => usedAt(a.key) - usedAt(b.key)).slice(0, 60));

  const crowd = fromRoom ? room!.people : everyone;
  const fits = crowd.filter(p => t.trait === '*' || traitsOf(p.bio).some(x => x.id === t.trait));
  const authors = fits.filter(p => !recentAuthors.includes(p.id));
  const author = pick(authors.length ? authors : fits);
  const others = [...shuffle(fromRoom ? room!.people : []), ...shuffle(everyone)].filter((p, i, all) => p.id !== author.id && all.findIndex(x => x.id === p.id) === i);
  const roles: Record<string, Person> = { A: author, B: others[0], C: others[1], D: others[2] };
  const fill = (s: string) => vary(s).replace(/\{R\}/g, room?.name ?? '').replace(/\{([ABCD])\}/g, (_, r: string) => roles[r].name);

  let time = at;
  const now = Date.now();
  const comments = t.replies.map(r => {
    // 剛發的貼文，留言會一則一則出現；舊貼文的留言早就在那裡了。
    time += live ? 2500 + rand(3000) : (2 + rand(18)) * MINUTE;
    return { id: crypto.randomUUID(), who: roles[r.role], text: fill(r.text), at: live ? time : Math.min(time, now) };
  });
  return {
    key: fromRoom ? t.key + room!.name : t.key,
    post: { id: crypto.randomUUID(), who: author, text: fill(t.text), ...(t.scene === '-' ? {} : { scene: t.scene }), at, likes: 3 + rand(60), comments },
  };
}

function addPosts(feed: Feed, rooms: Room[], times: number[], live: boolean): Feed {
  const next = times.reduce((f, at) => {
    const { post, key } = makePost(f, rooms, at, live);
    return { ...f, posts: [post, ...f.posts], used: [...f.used.filter(k => k !== key), key] };
  }, feed);
  return { posts: next.posts.slice(0, MAX_POSTS), used: next.used.slice(-2500), updated: Date.now() };
}

/** 打開動態牆時補上離開這段時間的新貼文；第一次來會先放六則。 */
export function catchUp(feed: Feed, rooms: Room[], now = Date.now()): Feed {
  if (!feed.updated) return addPosts(feed, rooms, [20, 14, 9, 5, 2, .4].map(h => now - h * HOUR), false);
  const gap = now - feed.updated;
  const count = Math.min(4, Math.floor(gap / (3 * HOUR)));
  if (count < 1) return feed;
  const span = Math.min(gap, 20 * HOUR) / (count + 1);
  return addPosts(feed, rooms, Array.from({ length: count }, (_, i) => now - span * (count - i)), false);
}
export const refresh = (feed: Feed, rooms: Room[]): Feed => addPosts(feed, rooms, [Date.now()], true);

// ── 使用者發文與留言 ──
/** 挑一句符合情境、而且最近沒在動態牆上出現過的話。 */
function respond(moods: typeof onPost, text: string, feed: Feed, post: Post): string {
  const said = new Set([post, ...feed.posts].flatMap(p => p.comments.map(c => normalize(c.text))));
  const lines = moods.find(m => m.match.test(text))!.lines;
  const fresh = (xs: string[]) => xs.filter(x => !said.has(normalize(x)));
  const general = fresh(moods[moods.length - 1].lines);
  const options = fresh(lines);
  if (options.length) return pick(options);
  return pick(general.length ? general : lines.filter(x => !post.comments.slice(-3).some(c => c.text === x)));
}
const editPost = (feed: Feed, id: string, fn: (p: Post) => Post): Feed => ({ ...feed, posts: feed.posts.map(p => p.id === id ? fn(p) : p) });
const historyOf = (post: Post) => [{ sender: post.who.id, text: post.text }, ...post.comments.map(c => ({ sender: c.who.id, text: c.text }))];

export function writePost(feed: Feed, rooms: Room[], text: string): Feed {
  const post: Post = { id: crypto.randomUUID(), who: me, text, at: Date.now(), likes: 0, comments: [] };
  const crowd = castOf(rooms);
  // 聊天室裡的角色最關心你，優先來留言。
  const friends = shuffle(crowd.slice(0, 8)).slice(0, 2 + rand(2));
  let at = Date.now();
  for (const who of friends) {
    at += 2500 + rand(3500);
    post.comments.push({ id: crypto.randomUUID(), who, text: respond(onPost, text, feed, post), at });
  }
  return { ...feed, posts: [post, ...feed.posts].slice(0, MAX_POSTS) };
}

export function writeComment(feed: Feed, rooms: Room[], id: string, text: string): Feed {
  return editPost(feed, id, post => {
    const at = Date.now();
    const next = { ...post, comments: [...post.comments, { id: crypto.randomUUID(), who: me, text, at }] };
    // 作者會回你；留言裡點名的角色、或自己貼文下的角色，也會接話。
    const commenters = [...new Map(post.comments.filter(c => c.who.id !== me.id).map(c => [c.who.id, c.who])).values()];
    const named = [...commenters, ...castOf(rooms)].find(p => text.includes(p.name));
    const who = named ?? (post.who.id === me.id ? pickSpeaker(text, commenters.length ? commenters : castOf(rooms), historyOf(post)) : post.who);
    next.comments.push({ id: crypto.randomUUID(), who, text: respond(onComment, text, feed, next), at: at + 2200 + rand(1800) });
    return next;
  });
}
export const toggleLike = (feed: Feed, id: string) => editPost(feed, id, p => ({ ...p, liked: !p.liked }));
export const removePost = (feed: Feed, id: string): Feed => ({ ...feed, posts: feed.posts.filter(p => p.id !== id) });
export const removeComment = (feed: Feed, id: string, comment: string) => editPost(feed, id, p => ({ ...p, comments: p.comments.filter(c => c.id !== comment) }));
