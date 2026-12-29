// 本機對話引擎（不連網、不需要金鑰）。
// generateConversation：依情境、類型、風格、長度與角色個性組出一整段對話，同一段內不重複句子。
// replyTo：依使用者剛說的話、前文與角色個性回一則訊息。
// 之後若要接真正的 AI，保留這兩個函式的輸入輸出，換掉內部實作即可。
import { topics, type Topic } from './topics';
import { callbacks, closers, echoes, follows, formal, formalFollow, formalOpeners, formalReactions, general, intents, kindLines, openers, reactions, styleLines, styleSays, traits, twistReactions, type Intent } from './library';

export type Speaker = { id: string; name: string; bio: string };
export type Line = { sender: string; text: string; time: string; /** 一小段對話的第一句；照片、紅包等訊息只會插在這種句子之前 */ beat?: boolean };
export type Past = { sender: string; text: string };
type Turn = { role: string; text: string };
type Exchange = { phase: number; turns: Turn[]; trait?: string };
type Slots = Record<string, string>;

const ME = 'me';
const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(xs: readonly T[]): T => xs[rand(xs.length)];
const shuffle = <T,>(xs: readonly T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** 比對用：只留文字，標點、空白、Emoji 的差異不算不同句子。 */
export const normalize = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

const cache = new Map<string, Exchange[]>();
function parse(block: string, trait?: string): Exchange[] {
  const hit = cache.get(block); if (hit) return hit;
  const out = block.trim().split('\n').map(row => ({
    phase: Number(row[0]), trait,
    turns: row.slice(2).split(' / ').map(t => ({ role: t[0], text: t.slice(2).trim() })),
  }));
  cache.set(block, out); return out;
}

// ── 情境分析 ──
function findTopics(text: string): Topic[] {
  const scored = topics.map(t => ({ t, n: text.match(new RegExp(t.match.source, 'g'))?.length ?? 0 })).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  return scored.slice(0, 2).map(x => x.t);
}
const daily = topics[topics.length - 1];

const cast = /(兩|二|三|四|五|幾|一)(位|個|群|對)|情侶|夫妻|閨蜜|室友們|一家人|兄弟|姊妹|姐妹|同事們|好友們/;
/** 「地點，人物＋發生的事」（情境骰子的格式）裡發生的那件事；不是這種格式就回傳空字串。 */
function eventOf(prompt: string): string {
  return prompt.match(/[，,][^，,。]{2,}?((?:發現|收到|撿到|找到|突然|必須|不小心|接到|打賭|決定|被|同時夢|為了|遇到|答應|抽到).{3,20}?)(?=[，。！？,.!?\n]|$)/)?.[1] ?? '';
}
function subjectOf(prompt: string, topic: Topic): string {
  const first = prompt.trim().split(/[，。！？,.!?\n；;、]/).find(s => s.trim()) ?? '';
  let s = first.trim();
  const event = eventOf(prompt);
  if (event) s = event;
  else if (cast.test(s)) {
    // 「兩位好友在深夜討論旅行計畫」是場景描述，只取真正在聊的事。
    const m = s.match(/(?:討論|聊到|聊著|聊|談論|談|商量|爭論|計畫|規劃|準備)(.{2,})$/);
    s = m ? m[1].replace(/^(一下|關於|著|要(?!不))/, '') : topic.label;
  }
  s = s.replace(/[「」『』"']/g, '');
  return s.length < 2 ? topic.label : s.length > 20 ? `${s.slice(0, 19)}…` : s;
}

const places = /台北|台中|台南|高雄|花蓮|台東|宜蘭|墾丁|澎湖|金門|馬祖|綠島|蘭嶼|小琉球|九份|阿里山|日月潭|基隆|嘉義|屏東|南投|新竹|日本|東京|大阪|京都|沖繩|北海道|韓國|首爾|泰國|曼谷|香港|新加坡|巴黎|倫敦|紐約|海邊|山上|夜市|圖書館|咖啡廳|學校|公園|遊樂園|動物園/g;
const foods = /火鍋|麻辣鍋|燒肉|壽司|拉麵|牛肉麵|鹹酥雞|珍奶|蛋糕|披薩|炸雞|滷肉飯|水餃|甜點|咖啡|燒烤|牛排|早午餐/g;
const days = /今天|今晚|明天|後天|這週末|週末|下週|下個月|暑假|寒假|連假|跨年|聖誕節?|中秋|過年|星期[一二三四五六日天]|週[一二三四五六日]/;

function makeSlots(prompt: string, topic: Topic): Slots {
  const two = (own: string[], given: RegExpMatchArray | null) => {
    const wanted = [...new Set(given ?? [])];
    const rest = shuffle(own.filter(x => !wanted.includes(x)));
    return [...wanted, ...rest];
  };
  const p = two(topic.p, prompt.match(places)), f = two(topic.f, prompt.match(foods)), i = two(topic.i, null);
  const w = prompt.match(days)?.[0] ?? pick(['這週六', '星期天', '後天', '下週五', '明天']);
  const late = /深夜|半夜|今晚|宵夜|晚上/.test(prompt);
  const h = late ? pick(['晚上九點', '晚上十點', '晚上十點半']) : pick(['早上十點', '下午兩點', '下午四點半', '傍晚六點', '晚上七點']);
  const hour = topic.id === 'fantasy' ? pick(['凌晨三點', '午夜十二點', '凌晨四點']) : h;
  return { p: p[0], p2: p[1], f: f[0], f2: f[1], i: i[0], i2: i[1], x: pick(topic.x), w, h: hour, k1: topic.points[0], k2: topic.points[1], k3: topic.points[2], s: subjectOf(prompt, topic) };
}
const fill = (s: string, slots: Slots) => s
  .replace(/\[([^\]]+)\]/g, (_, o: string) => pick(o.split('|')))
  .replace(/\{(\w+)\}/g, (_, k: string) => slots[k] ?? '');

// ── 語氣 ──
export const traitsOf = (bio: string) => traits.filter(t => t.match.test(bio));
const styleEmoji: Record<string, string> = { 自然: '😊🙂👍☺️', 搞笑: '😂🤣😆🫠', 曖昧: '🥰☺️💛🌙', 八卦: '👀🤫😳🍿', 戲劇化: '😭💔🔥🎭', 正式: '🙂🙏📌' };
const notQuestion = /重點是|不知道|不確定|^想什麼|^問那|裝作|^說/;
const splitEmoji = (s: string) => [...new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(s)].map(x => x.segment);
const question = /(嗎|呢|什麼|幾點|哪[一間家裡個邊種張次首段天]?|誰|怎樣|多少|多久|多辣|幾號|幾次|為什麼|怎麼[說算回辦想]|好不好|要不要|是不是|有沒有|可以嗎|會怎樣)$|^(你知道|你猜|是誰|怎麼).{0,6}$|^這個群組誰|^你是.*還是|^白色跟|^如果.*(哪種|什麼)$/;
// 沒有逗號的短句裡出現疑問詞，也當成問句；「什麼都」「不知道哪」這類陳述句除外。
const shortQuestion = /為什麼|怎麼|什麼|哪[裡一個幾間天種張]|誰|幾|多[久少遠重大]|還是.+[我你的]$/;
const statement = /[都就]|不知|不用|沒有?什麼|沒有人|記得|想知道|我?懂|好幾|幾乎|忘|不(准|要|能|想|敢|太)|怎麼(還|這麼|到現在)|^(我|對|因為|有|看|聽|想|考|像|多走)(?!們|可以|要|房間|媽|煮)|[，、]/;
/** 轉述或陳述裡帶到疑問詞，例如「老師問我想做什麼」「要看你想找誰」。 */
const reported = /(問(我|大家|我們)|教我|不用解釋|忘記|還[剩有]幾天|要看你|^你先說|你看看|先跟我說|好像[都在]|我想看看|我會先看|先定義|決定誰|不要問我).*[^嗎呢]$/;
const isQuestion = (s: string) => !notQuestion.test(s) && !reported.test(s) && (question.test(s) || (s.length <= 14 && shortQuestion.test(s) && !statement.test(s)));
const formalQuestion = /請問|是否|應如何|(嗎|如何|什麼|為何|多大|哪個環節|哪一個|哪一段最難理解|由誰負責|可參考|如何處理)$|由誰做/;
function polish(raw: string, style: string, topic: Topic, emoji: boolean, traitIds: string[] = []): string {
  let s = raw.trim();
  if (style === '正式') { if (!/[。？！?…]$/.test(s)) s += formalQuestion.test(s) ? '？' : '。'; }
  else if (!/[。？！?…～]$/.test(s)) {
    if (isQuestion(s)) s += '？';
    else if (traitIds.includes('lively') && Math.random() < .5) s += pick(['！', '～']);
    else if (style === '戲劇化' && Math.random() < .35) s += pick(['……', '！']);
    else if (style === '曖昧' && Math.random() < .2) s += '～';
  }
  if (emoji && Math.random() < (style === '正式' ? .1 : .26)) s += ` ${pick(splitEmoji(Math.random() < .5 ? topic.emoji : styleEmoji[style] ?? styleEmoji.自然))}`;
  return s;
}

// ── 整段生成 ──
export type GenerateOptions = { prompt: string; people: Speaker[]; kind: string; style: string; length: string; emoji: boolean; /** 其他作品裡已出現過的句子，會盡量避開 */ avoid?: string[] };
const targets: Record<string, number> = { 短: 14, 中: 28, 長: 48 };
const recentExchanges: string[] = []; // 這次開啟期間用過的段落，下次生成排到後面

export function generateConversation(o: GenerateOptions): Line[] {
  const text = o.prompt.trim();
  // 有寫到發生什麼事時，以那件事的主題為主，地點和人物的主題為輔。
  const found = [...new Set([...findTopics(eventOf(text)), ...findTopics(text)])].slice(0, 2);
  // 沒填情境時，用對話類型推一個合理的方向。
  const fallback: Record<string, string> = { 情侶: 'love', 家庭: 'home', 同事: 'work' };
  const main = found[0] ?? (text ? daily : topics.find(t => t.id === fallback[o.kind]) ?? daily);
  const side = found[1];
  // 家人之間不套用曖昧台詞。
  const style = o.kind === '家庭' && o.style === '曖昧' ? '自然' : o.style;
  const slots = makeSlots(text, main);
  const target = targets[o.length] ?? targets.中;
  const everyone = [ME, ...o.people.map(p => p.id)];
  const nameOf = (id: string) => id === ME ? '你' : o.people.find(p => p.id === id)?.name ?? '你';
  const traitMap = new Map(o.people.map(p => [p.id, traitsOf(p.bio)]));
  const avoid = new Set((o.avoid ?? []).map(normalize));

  const key = (e: Exchange) => e.turns[0].text;
  const usable = (e: Exchange) => everyone.length >= new Set(e.turns.map(t => t.role)).size;
  /** 隨機排序，最近用過或其他作品出現過的段落放後面。 */
  const order = (es: Exchange[]) => shuffle(es.filter(usable)).map(e => ({ e, cost: recentExchanges.lastIndexOf(key(e)) + 1 + (e.turns.some(t => avoid.has(normalize(t.text))) ? 500 : 0) })).sort((a, b) => a.cost - b.cost).map(x => x.e);

  const isFormal = style === '正式';
  const topicEx = parse(main.lines);
  const mid = (e: Exchange) => e.phase >= 2 && e.phase <= 4;
  const traitPool = shuffle(o.people.flatMap(p => (traitMap.get(p.id) ?? []).flatMap(t => parse(t.lines, t.id))));
  const queues: Record<string, Exchange[]> = isFormal
    ? { formal: order(parse(formal).filter(mid)), trait: [], topic: [], style: [], kind: [], side: [], general: [] }
    : {
      topic: order(topicEx.filter(mid)),
      style: order(parse(styleLines[style] ?? styleLines.自然)),
      kind: order(parse(kindLines[o.kind] ?? kindLines.其他)),
      trait: order([...new Set(traitPool)]),
      side: side ? order(parse(side.lines).filter(e => e.phase === 2)) : [],
      general: order(parse(general)),
    };
  const opener = order(parse(isFormal ? formalOpeners : openers))[0];
  const closer = order(isFormal ? parse(formal).filter(e => e.phase === 5) : [...topicEx.filter(e => e.phase === 5), ...parse(closers)])[0];

  const chosen: Exchange[] = [];
  let count = opener.turns.length + closer.turns.length, twist = false;
  const pattern = isFormal ? ['formal'] : ['topic', 'style', 'trait', 'topic', 'kind', 'topic', 'side', 'style', 'topic', 'general', 'trait'];
  for (let step = 0, misses = 0; count < target && misses < pattern.length; step++) {
    const q = queues[pattern[step % pattern.length]];
    let next = q.shift();
    while (next && next.phase === 3 && twist) next = q.shift(); // 一段對話只安排一次意外
    if (!next) { misses++; continue; }
    misses = 0; if (next.phase === 3) twist = true;
    chosen.push(next); count += next.turns.length;
  }
  // 依劇情階段排序：展開 → 出狀況 → 收斂；同階段維持隨機。
  const body = shuffle(chosen).map(e => ({ e, at: e.phase === 2 ? 2 + Math.random() * 2.1 : e.phase === 3 ? 3 + Math.random() * .5 : 4 + Math.random() * .5 })).sort((a, b) => a.at - b.at).map(x => x.e);

  const spoken = new Map(everyone.map(id => [id, 0]));
  const used = new Set<string>();
  const out: Line[] = [];
  const clock = startClock(text);
  let last = '';
  for (const e of [opener, ...body, closer]) {
    const roles: Record<string, string> = {};
    const free = () => shuffle(everyone.filter(id => !Object.values(roles).includes(id)));
    const weight = (id: string) => (spoken.get(id) ?? 0) * (id === ME ? .7 : 1); // 「我」是主角，多說一點
    if (e.trait) roles.T = shuffle(o.people.filter(p => traitMap.get(p.id)?.some(t => t.id === e.trait))).sort((a, b) => weight(a.id) - weight(b.id))[0].id;
    for (const t of e.turns) {
      if (roles[t.role]) continue;
      const first = Object.keys(roles).length === 0;
      roles[t.role] = free().sort((a, b) => (weight(a) + (first && a === last ? 99 : 0)) - (weight(b) + (first && b === last ? 99 : 0)))[0];
    }
    const local: Slots = { ...slots, A: nameOf(roles.A), B: nameOf(roles.B), C: nameOf(roles.C) };
    // 有些接話有好幾種說法，撞到前面說過的就換一種；真的換不掉才放棄這一小段。
    let raw: { sender: string; text: string }[] = [], clash = true;
    for (let i = 0; i < 6 && clash; i++) {
      raw = e.turns.map(t => ({ sender: roles[t.role], text: fill(t.text, local) }));
      clash = raw.some(r => used.has(normalize(r.text)));
    }
    if (clash) continue;
    clock.pause();
    for (const [n, r] of raw.entries()) {
      used.add(normalize(r.text));
      spoken.set(r.sender, (spoken.get(r.sender) ?? 0) + 1);
      out.push({ sender: r.sender, text: polish(r.text, style, main, o.emoji, (traitMap.get(r.sender) ?? []).map(t => t.id)), time: clock.tick(), ...(n ? {} : { beat: true }) });
      last = r.sender;
    }
    // 正式風格也讓角色個性露一次臉。
    if (isFormal) {
      const p = o.people.find(x => x.id === last), t = p && pick(traitMap.get(p.id)?.length ? traitMap.get(p.id)! : [undefined]);
      if (t && e !== opener && e !== closer && !used.has(normalize(t.formal)) && Math.random() < .6) { used.add(normalize(t.formal)); out.push({ sender: last, text: polish(t.formal, style, main, o.emoji), time: clock.tick() }); }
    }
    recentExchanges.push(key(e));
  }
  if (recentExchanges.length > 200) recentExchanges.splice(0, recentExchanges.length - 200);
  return out;
}

function startClock(prompt: string) {
  const range: [number, number] = /深夜|半夜|失眠|睡不著/.test(prompt) ? [22, 23] : /早上|早餐|早安/.test(prompt) ? [7, 9] : /午餐|中午/.test(prompt) ? [11, 12] : /晚上|今晚|晚餐|宵夜/.test(prompt) ? [18, 21] : [10, 19];
  let m = (range[0] + rand(range[1] - range[0] + 1)) * 60 + rand(20);
  return {
    pause: () => { m += pick([0, 0, 1, 2, 4]); },
    tick: () => { m += pick([0, 0, 1, 1, 2]); const t = m % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; },
  };
}

// ── 即時回覆 ──
/** 群組裡誰來回：被點名的優先，否則避開剛說過話的人。 */
export function pickSpeaker<P extends Speaker>(text: string, people: P[], history: Past[]): P {
  const named = people.find(p => p.name && text.includes(p.name));
  if (named) return named;
  const lastId = [...history].reverse().find(m => m.sender !== ME && m.sender !== 'system')?.sender;
  const rest = people.filter(p => p.id !== lastId);
  return pick(rest.length ? rest : people);
}

function intentOf(text: string): Intent { return intents.find(([, re]) => re.test(text))?.[0] ?? 'story'; }

/** 從使用者的話裡取一小段可以引用的重點；取不到乾淨的片段就不引用。 */
function keyOf(text: string): string {
  const s = text.split(/[，。！？,.!?\s～~…]/).map(x => x.replace(/^(我們|我|你|妳)?(今天|剛剛|現在|最近|昨天|明天)?(真的|好像|應該|可能)?(想要|想|要|在|有|覺得|去)?/, '').replace(/(了|啊|啦|喔|耶|吧|呢|嗎|的)+$/, '')).filter(x => x.length >= 2 && x.length <= 8);
  return s.sort((a, b) => b.length - a.length)[0] ?? '';
}

export type ReplyOptions = { text: string; speaker?: Speaker; history: Past[]; context?: string; style?: string; emoji: boolean; /** 不可再出現的完整訊息，例如重新生成前的版本 */ exclude?: string[] };
export function replyTo(o: ReplyOptions): string {
  const style = o.style ?? '自然', isFormal = style === '正式';
  const recent = o.history.filter(m => m.sender === ME).slice(-4).map(m => m.text).join(' ');
  const direct = findTopics(o.text)[0];
  const topic = direct ?? findTopics(recent)[0] ?? findTopics(o.context ?? '')[0] ?? daily;
  const slots = makeSlots(o.text, topic);
  const mine = o.speaker ? traitsOf(o.speaker.bio) : [];
  const said = normalize([...o.history.map(m => m.text), ...(o.exclude ?? [])].join('|').replace(/\|/g, ''));
  const seen = new Set([...o.history.map(m => m.text), ...(o.exclude ?? [])].map(normalize));
  /** 優先挑這個聊天室還沒說過的；都說過了就挑最久沒說的。 */
  const fresh = (xs: string[]) => {
    const filled = shuffle(xs).map(x => fill(x, slots));
    return filled.find(x => !said.includes(normalize(x))) ?? filled.sort((a, b) => said.lastIndexOf(normalize(a)) - said.lastIndexOf(normalize(b)))[0];
  };
  const unused = (xs: string[]) => xs.some(x => !said.includes(normalize(fill(x, slots))));
  const intent = intentOf(o.text);
  const asked = ['when', 'where', 'who', 'why', 'how', 'opinion', 'invite', 'yesno', 'what', 'busy', 'eat'].includes(intent);
  const heavy = ['sad', 'tired', 'angry', 'sorry'].includes(intent);
  const key = keyOf(o.text);
  const lastSystem = o.history[o.history.length - 2]?.sender === 'system' && o.history.length > 2;
  const earlier = o.history.slice(0, -3).filter(m => m.sender === ME && m.text.length >= 5 && m.text.length <= 16 && !/[「」]/.test(m.text));

  let best = '';
  for (let attempt = 0; attempt < 24; attempt++) {
    const parts: string[] = [];
    if (isFormal) {
      parts.push(fresh(formalReactions[intent] ?? formalReactions.story));
      if (Math.random() < .3 && mine.length) parts.push(pick(mine).formal);
      if (intent !== 'bye') parts.push(fresh(formalFollow));
    } else {
      const base = unused(reactions[intent]) ? reactions[intent] : asked || heavy ? reactions[intent] : reactions.story;
      parts.push(fresh(lastSystem && Math.random() < .7 ? twistReactions : base));
      const r = Math.random();
      const openings = ['今天想聊什麼？', '你那邊現在怎麼樣？', '有什麼新鮮事嗎？', '先說好消息還是壞消息？', '今天過得還好嗎？'];
      const says = () => fresh(mine.length && Math.random() < .65 ? pick(mine).says : styleSays[style] ?? styleSays.自然);
      if (intent === 'greet') parts.push(fresh(openings));
      else if (heavy) {
        const soft = mine.filter(t => ['caring', 'quiet'].includes(t.id));
        parts.push(soft.length && r < .4 ? fresh(pick(soft).says) : fresh(topics.find(t => t.id === 'night')!.ask));
      } else if (asked) {
        // 被問問題時先把答案講清楚，最多再補一句。
        if (direct && r < .5) parts.push(fresh(direct.ask)); else if (r < .8) parts.push(says());
      } else if (intent === 'story' || intent === 'happy') {
        const quotes = key ? echoes.map(e => e.replace('{k}', key)) : [];
        if (quotes.length && r < .35 && unused(quotes)) parts[0] = fresh(quotes);
        else if (earlier.length && r < .43) parts.push(fresh(callbacks.map(c => c.replace('{q}', pick(earlier).text.replace(/[。！？～\s]+$/, '')))));
        else if (!direct && r < .6) parts.push(says());
        if (parts.length < 2 || Math.random() < .35) parts.push(fresh(direct && Math.random() < .7 ? direct.ask : follows));
      } else if (intent !== 'bye' && r < .8) parts.push(fresh(intent === 'agree' && topic !== daily && r < .45 ? topic.ask : styleSays[style] ?? styleSays.自然));
    }
    best = parts.filter((x, i) => x && parts.indexOf(x) === i).map((x, i, a) => i < a.length - 1 && !/[。？！…]$/.test(x) ? `${x}${(isFormal ? formalQuestion.test(x) : isQuestion(x)) ? '？' : isFormal || /？$/.test(a[i + 1]) ? '。' : '，'}` : x).join('');
    if (!seen.has(normalize(best))) break;
  }
  return polish(best, style, topic, o.emoji, mine.map(t => t.id));
}

/** 重新生成單則訊息：依它前面那句重新回應，並避開目前與之前試過的版本。 */
const tried = new Map<string, string[]>();
export function rewrite(o: { id: string; index: number; messages: Past[]; people: Speaker[]; context?: string; style?: string; emoji: boolean }): string {
  const target = o.messages[o.index];
  const before = o.messages.slice(0, o.index);
  const cue = [...before].reverse().find(m => m.sender !== 'system' && m.sender !== target.sender);
  const past = [...(tried.get(o.id) ?? []), target.text];
  tried.set(o.id, past.slice(-40));
  const others = o.messages.slice(o.index + 1).map(m => m.text);
  return replyTo({ text: cue?.text ?? o.context ?? '嗨', speaker: o.people.find(p => p.id === target.sender), history: before, context: o.context, style: o.style, emoji: o.emoji, exclude: [...past, ...others] });
}
