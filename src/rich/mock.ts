// 照片、語音、收回、紅包、投票的本機素材與安排方式。不連網、不需要金鑰。
// enrich：在整段生成的對話裡穿插這些訊息。
// planReactions：使用者傳出這些訊息後，角色怎麼反應。
// richReply：角色即時回覆時，偶爾（或被要求時）改用照片、語音、紅包或投票。
import { moreAfterMine, moreGreetings, moreGreetingsFor, morePhotoIntro, morePhotoSays, morePolls, morePollSays, moreRecallAsk, moreSlips, moreThanksMany, moreThanksOne, moreTieSays, voiceBits } from './mockMore';
import { lastAfterMine, lastGreetings, lastGreetingsFor, lastPhotoIntro, lastPhotoSays, lastPolls, lastPollSays, lastRecallAsk, lastSlips, lastThanksMany, lastThanksOne, lastTieSays, lastVoice } from './mockLast';
import { captionsOf, saysOf, sceneById, scenes, type Scene } from './scenes';
import { nearby } from './nearby';
import { leader, openPacket, vote, type Extra, type Packet, type Poll, type RichMsg } from './types';

type Who = { id: string; name: string };
type Draft = { sender: string; text: string; time: string; beat?: boolean; extra?: Extra };

const ME = 'me';
const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(xs: readonly T[]): T => xs[rand(xs.length)];
const shuffle = <T,>(xs: readonly T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 用過的句子記在這台裝置，重新整理後也會先挑沒用過的。
const RECENT_KEY = 'acs-rich-recent';
const recent: string[] = (() => { try { const x: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]'); return Array.isArray(x) ? x.filter(v => typeof v === 'string') : []; } catch { return []; } })();
/** 優先挑最近沒用過的句子。 */
function fresh(xs: readonly string[]): string {
  const [x] = shuffle(xs).sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b));
  recent.push(x);
  if (recent.length > 1200) recent.splice(0, 300);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent)); } catch { /* 存不進去只是比較容易重複 */ }
  return x;
}

// ── 投票題目 ──
type PollIdea = { match?: RegExp; q: string; options: string[] };
export const pollIdeas: PollIdea[] = [
  { match: /吃|餐|美食|火鍋|宵夜|飯/, q: '這餐吃什麼？', options: ['火鍋', '燒肉', '拉麵', '都可以（請負責洗碗）'] },
  { match: /吃|甜點|飲料|奶茶|咖啡/, q: '飲料要點什麼？', options: ['珍珠奶茶', '四季春', '黑咖啡', '白開水，謝謝'] },
  { match: /吃|餐|鍋/, q: '香菜到底可不可以加？', options: ['加好加滿', '一片都不行', '看湯底決定'] },
  { match: /旅|玩|海|山|出發|露營|出遊/, q: '這次要去哪裡？', options: ['看海', '爬山', '城市散步', '待在民宿不出門'] },
  { match: /旅|玩|出發|機票|出遊/, q: '早上幾點集合？', options: ['七點，衝一波', '九點，人類的時間', '睡到自然醒'] },
  { match: /旅|玩|出發|民宿|飯店/, q: '誰負責排行程？', options: ['抽籤', '猜拳輸的', '走到哪算哪'] },
  { match: /電影|追劇|看片|影集/, q: '今晚看哪一種？', options: ['恐怖片', '愛情片', '動畫', '看預告看到睡著'] },
  { match: /遊戲|打怪|連線|副本/, q: '今晚打什麼？', options: ['合作闖關', '互相傷害', '蓋房子種田'] },
  { match: /生日|慶生|派對|慶祝|跨年/, q: '蛋糕要什麼口味？', options: ['草莓', '巧克力', '芋頭', '鹹酥雞疊成塔'] },
  { match: /生日|驚喜|派對|慶祝/, q: '驚喜由誰負責說漏嘴？', options: ['我不會', '反正不是我', '已經說漏了'] },
  { match: /禮物|聖誕|交換/, q: '交換禮物的預算？', options: ['三百', '五百', '手作無價'] },
  { match: /考試|讀書|報告|作業|小組/, q: '目前讀到哪裡了？', options: ['第一章', '目錄', '還在找課本'] },
  { match: /小組|報告|簡報/, q: '誰上台報告？', options: ['聲音最大的', '最晚交資料的', '抽籤決定'] },
  { match: /工作|上班|會議|專案|加班|客戶/, q: '會議改什麼時間？', options: ['上午十點', '下午兩點', '改成寄信就好'] },
  { match: /工作|上班|同事|公司/, q: '下午茶訂哪種？', options: ['鹹的', '甜的', '兩種都要'] },
  { match: /貓|狗|寵物|毛孩/, q: '新玩具牠會玩多久？', options: ['一整天', '五分鐘', '只玩包裝盒'] },
  { match: /運動|跑步|健身|減肥|球/, q: '這週運動幾次？', options: ['三次', '一次，心意到就好', '下週開始'] },
  { match: /鬼|怪談|密室|靈異|地下室|舊校舍/, q: '要不要進去看看？', options: ['進去', '先回家', '派別人進去'] },
  { match: /案|線索|偵探|兇手|祕密|秘密/, q: '你覺得誰最可疑？', options: ['第一個到的人', '太冷靜的那位', '提議投票的人'] },
  { match: /末日|外星|殭屍/, q: '末日只能帶一樣東西？', options: ['泡麵', '充飽的行動電源', '你們'] },
  { match: /喜歡|告白|約會|曖昧|感情/, q: '這樣算不算有意思？', options: ['算，非常算', '只是人很好', '再觀察一週'] },
  { match: /搬家|打掃|房間|租屋/, q: '誰負責搬最重的那箱？', options: ['猜拳', '搬家公司', '先放著，會有辦法'] },
  { q: '週末什麼時候有空？', options: ['星期六下午', '星期天早上', '晚上都可以', '我在家躺著'] },
  { q: '今天誰最有可能遲到？', options: ['我自己', '樓上那位', '大家一起'] },
  { q: '群組要不要改名字？', options: ['要，現在就改', '維持原樣', '每天換一個'] },
  { q: '要不要開視訊？', options: ['開', '只開聲音', '我頭髮很亂，不行'] },
  ...morePolls,
  ...lastPolls,
];
const pollSays = ['{top}領先，我沒意見', '看來{top}要贏了', '{top}那票是我投的，不用謝', '民主的結果就是{top}', '這樣就決定是{top}了吧', ...morePollSays, ...lastPollSays];
const tieSays = ['票數好膠著，氣氛緊張', '平手了，要加賽嗎', '還有人沒投，不要裝沒看到', '這題比想像中難選', ...moreTieSays, ...lastTieSays];

// ── 紅包 ──
export const greetings = ['請你喝飲料', '辛苦了，收下', '小小心意', '今天也要開心', '祝你一切順利', '先說好，不准退', '補你上次的晚餐錢', '手氣測試', '恭喜恭喜'];
const greetingsFor: [RegExp, string[]][] = [
  [/生日|慶生|壽星/, ['生日快樂，又長大一歲', '壽星專用']],
  [/過年|新年|除夕|春節/, ['新年快樂，歲歲平安', '紅包拿來，喔不對，是給你']],
  [/婚禮|結婚|喜糖/, ['新婚快樂', '祝福滿滿']],
  [/考試|面試|比賽|上台/, ['先預祝成功', '考運都包在裡面']],
  [/感冒|發燒|生病|醫院/, ['買點好吃的，快點好起來']],
  [/加班|工作|上班/, ['加班辛苦了', '買杯咖啡撐一下']],
];
export const amounts = [6, 18, 50, 66, 88, 100, 168, 200, 520, 666];
const thanksOne = ['收到了，這份人情我記住了', '怎麼這麼突然，謝謝你', '我截圖留念了', '那下一餐換我請', '太客氣了，但我收得很快', ...moreThanksOne, ...lastThanksOne];
const thanksMany = ['我領到 {n} 元，今天運氣可以', '{n} 元，剛好買一杯飲料', '手慢就沒了，謝謝', '才 {n} 元，我的手氣留在上輩子', '搶到了，謝謝老闆', ...moreThanksMany, ...lastThanksMany];
const afterMine = ['有領到就好，不用客氣', '拿去買點好吃的', '開心嗎，開心就好', '不可以說我小氣喔', ...moreAfterMine, ...lastAfterMine];

// ── 收回訊息：[收回的原文, 對方追問, 解釋] ──
type Slip = { style?: string; lines: [string, string, string] };
const slips: Slip[] = [
  { lines: ['媽，我今天會晚點回家', '你剛剛是不是叫我媽', '你什麼都沒看到'] },
  { lines: ['牛奶、雞蛋、衛生紙，還有不要再買餅乾', '那是你的購物清單嗎', '傳錯視窗了，請忘記'] },
  { lines: ['好的收到，謝謝主管', '主管？', '我切視窗切太快了'] },
  { lines: ['哈哈哈哈哈哈我真的笑到流眼淚', '你收回了什麼', '笑過頭了，保持形象'] },
  { lines: ['其實那件事是我做的', '等一下，我好像看到什麼了', '你看錯了，我們繼續'] },
  { lines: ['我現在在廁所', '收回也來不及了', '那就當作彼此的祕密'] },
  { lines: ['晚安寶貝，親一個', '你剛剛傳給誰的', '給我家的貓，真的'] },
  { lines: ['我覺得我剛剛講得不太好', '幹嘛收回，我有看到', '好啦，那你就當沒看到'] },
  { lines: ['今天的我也太好看了吧', '收回什麼，讓我看', '自言自語而已'] },
  { lines: ['asdfghjkl', '你家的貓又上鍵盤了嗎', '是我的手肘'] },
  { style: '曖昧', lines: ['我剛剛一直在等你的訊息', '你收回的那句，可以再說一次嗎', '等我更有勇氣的時候'] },
  { style: '曖昧', lines: ['其實我有點想你', '我看到了喔', '那你要當沒看到，還是要回答'] },
  { style: '搞笑', lines: ['我要去當忍者了，不要找我', '忍者會先傳訊息通知嗎', '所以我收回了，這才專業'] },
  { style: '八卦', lines: ['就是坐你旁邊那位', '你收回得太快了，再傳一次', '這裡不方便，私下說'] },
  { style: '戲劇化', lines: ['如果我明天消失，不要找我', '你收回的是什麼意思', '沒事，我只是劇看太多'] },
  ...moreSlips,
  ...lastSlips,
];
const recallAsk = ['你剛剛收回什麼？', '我有看到喔', '收回也來不及了', '是傳錯人嗎？', '好奇會睡不著，你講一下', ...moreRecallAsk, ...lastRecallAsk];

const voiceAsk = /(傳|用|發|錄).{0,4}語音|聽.{0,6}聲音/;
const photoAsk = /(傳|拍|看|給我|有沒有|分享).{0,8}(照片|自拍|圖片)|拍給我/;
const packetAsk = /紅包/;
const pollAsk = /投票|表決/;
const photoIntro = ['拍好了，你看', '給你看一下', '剛好手機裡有這張', '這張可以嗎', ...morePhotoIntro, ...lastPhotoIntro];

const plain = (s: string) => s.replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}]/gu, '').trim();
/** 只在「現在就在眼前」的句子後面配照片；否定、疑問、約時間、回憶和比喻都跳過。 */
const unsure = /小心|平常|不|沒|別|忘|壞|約|明天|後天|昨天|前天|下週|下個|星期|這週|上次|那次|小時候|以前|當時|等等|之後|如果|夢|像|假裝|隔著|想|記得|說|會|差一點|以為|準備|遲到|誰|[？?「]/;
const atHand = /剛|正在|到了|我在|買|煮|烤|這|今天|現在|我家|拍|開了|好漂亮|好香|坐在|站在|走到|路過|看到/;
const showable = (text: string) => atHand.test(text) && !unsure.test(text);
/** 話題對得上的照片；有好幾張時先挑最近沒出現過的。 */
const scenesFor = (text: string) => shuffle(scenes.filter(s => s.match.test(text))).sort((a, b) => recent.lastIndexOf(`#${a.id}`) - recent.lastIndexOf(`#${b.id}`));
const sceneIn = (text: string): Scene | undefined => scenesFor(text).find(s => s.id !== 'selfie');
const everyday = ['cat', 'dog', 'coffee', 'sunset', 'selfie', 'plant', 'bubbletea', 'rainbow', 'bento', 'laundry', 'bread', 'ice', 'bike', 'kidart', 'books', 'burnt', 'hamster', 'bird',
  'shoes', 'umbrella', 'sofa', 'dishes', 'todo', 'candle', 'notebook', 'alarm', 'donut', 'pudding', 'cookie', 'riceball', 'juice', 'cocoa', 'sweetpotato', 'fruit', 'friedrice', 'teaegg', 'duck', 'squirrel', 'butterfly', 'owl', 'park', 'alley', 'crosswalk', 'cvs', 'sunrise', 'maple', 'footprints', 'gnome'];
/** 照片出現過就記下來，下次換別張。 */
const useScene = (s: Scene) => { recent.push(`#${s.id}`); return s; };
const freshest = (ids: string[]) => shuffle(ids).sort((a, b) => recent.lastIndexOf(`#${a}`) - recent.lastIndexOf(`#${b}`)).map(id => sceneById(id)!);
/** 沒有句子配得上時的照片：先找話題相近的，再從日常裡挑。 */
const looseScenes = (topic: string) => [...freshest([...new Set([...scenesFor(topic).map(s => s.id), ...nearby(topic)])].filter(id => id !== 'selfie')), ...freshest(everyday)];

export function randomPoll(context = ''): { text: string; extra: Poll } {
  const fits = pollIdeas.filter(p => p.match?.test(context));
  const pool = fits.length ? fits : pollIdeas.filter(p => !p.match);
  const q = fresh(pool.map(p => p.q));
  const idea = pool.find(p => p.q === q)!;
  return { text: idea.q, extra: { type: 'poll', options: idea.options.map(text => ({ id: crypto.randomUUID(), text, votes: [] })) } };
}
const randomGreeting = (context: string) => {
  const special = [...greetingsFor, ...moreGreetingsFor, ...lastGreetingsFor].filter(([re]) => re.test(context)).flatMap(([, xs]) => xs);
  return fresh(special.length ? special : [...greetings, ...moreGreetings, ...lastGreetings]);
};
export const newPacket = (amount: number, count: number): Packet => ({ type: 'packet', amount: Math.max(amount, count), count, opened: [] });
const commentOn = (p: Poll) => { const top = leader(p); return top ? fresh(pollSays).replace('{top}', `「${top.replace(/（.*/, '')}」`) : fresh(tieSays); };
const thanksFor = (p: Packet, by: string) => fresh(p.count > 1 ? thanksMany : thanksOne).replace('{n}', String(p.opened.find(o => o.by === by)?.amount ?? 1));

// ── 整段生成 ──
const allVoice = [...voiceBits, ...lastVoice];
export type EnrichOptions = { lines: Draft[]; people: Who[]; prompt: string; kind: string; style: string; length: string };
export function enrich({ lines, people, prompt, kind, style, length }: EnrichOptions): Draft[] {
  const formal = style === '正式', group = people.length > 1;
  const wanted = Math.ceil(({ 短: 2, 中: 4, 長: 6 }[length] ?? 4) / (formal ? 2 : 1));
  const others = shuffle(['recalled', ...(formal ? [] : ['packet']), ...(group ? ['poll'] : [])]);
  const plan = ['photo', ...(formal ? [] : ['voice']), ...others, 'photo', ...(formal ? [] : ['voice'])].slice(0, wanted);

  const before = new Map<number, Draft[]>(), after = new Map<number, Draft[]>(), swap = new Map<number, Draft>();
  const taken = new Set<number>(), usedScenes = new Set<string>();
  const free = (i: number) => i > 0 && i < lines.length - 1 && ![i - 1, i, i + 1].some(x => taken.has(x));
  const spots = (ok: (i: number) => boolean) => shuffle(lines.map((_, i) => i).filter(i => free(i) && ok(i)));
  /** 兩小段對話之間才能插入新的一小段，不會打斷一問一答。 */
  const gap = () => spots(i => !!lines[i].beat)[0];
  const ids = [ME, ...people.map(p => p.id)];
  const someone = (...not: string[]) => pick(ids.filter(id => !not.includes(id)));
  const insert = (i: number, xs: Omit<Draft, 'time'>[]) => { taken.add(i); before.set(i, xs.map(x => ({ ...x, time: lines[i - 1].time }))); };

  for (const type of plan) {
    if (type === 'photo') {
      const fit = (n: number) => !showable(lines[n].text) ? undefined : scenesFor(lines[n].text).find(s => s.id !== 'selfie' && !usedScenes.has(s.id));
      const i = spots(n => !!fit(n))[0];
      if (i !== undefined) {
        const scene = useScene(fit(i)!);
        usedScenes.add(scene.id); taken.add(i);
        after.set(i, [{ sender: lines[i].sender, text: '', time: lines[i].time, extra: { type: 'photo', scene: scene.id } }]);
        continue;
      }
      const at = gap();
      const scene = looseScenes(prompt).find(s => !usedScenes.has(s.id));
      if (at === undefined || !scene || formal) continue;
      usedScenes.add(useScene(scene).id);
      const a = someone(lines[at - 1].sender);
      insert(at, [{ sender: a, text: fresh(captionsOf(scene)), extra: { type: 'photo', scene: scene.id } }, { sender: someone(a), text: fresh(saysOf(scene)) }]);
    } else if (type === 'voice') {
      // 一半是語音專屬的小段子，一半是把原本的一句話改用語音說。
      const at = Math.random() < .5 ? gap() : undefined;
      if (at !== undefined) {
        const fits = allVoice.filter(v => v.match?.test(prompt));
        const pool = fits.length && Math.random() < .6 ? fits : allVoice.filter(v => !v.match);
        const said = fresh(pool.map(v => v.lines[0]));
        const a = someone();
        insert(at, [{ sender: a, text: said, extra: { type: 'voice' } }, { sender: someone(a), text: pool.find(v => v.lines[0] === said)!.lines[1] }]);
        continue;
      }
      const i = spots(n => plain(lines[n].text).length >= 9)[0];
      if (i === undefined) continue;
      taken.add(i);
      swap.set(i, { ...lines[i], text: plain(lines[i].text), extra: { type: 'voice' } });
    } else if (type === 'recalled') {
      const at = gap();
      const fits = slips.filter(s => (!s.style || s.style === style) && !(kind === '家庭' && /媽/.test(s.lines[0])));
      if (at !== undefined && !formal && Math.random() < .65) {
        const first = fresh(fits.map(s => s.lines[0]));
        const [said, ask, reply] = fits.find(s => s.lines[0] === first)!.lines;
        const a = someone(), b = someone(a);
        insert(at, [{ sender: a, text: said, extra: { type: 'recalled' } }, { sender: b, text: ask }, { sender: a, text: reply }]);
      } else {
        // 打到一半就送出，收回後重新傳一次。
        const i = spots(n => plain(lines[n].text).length >= 8)[0];
        if (i === undefined) continue;
        taken.add(i);
        const whole = plain(lines[i].text);
        before.set(i, [{ sender: lines[i].sender, text: whole.slice(0, Math.ceil(whole.length * .5)).replace(/[，。、\s]+$/, ''), time: lines[i].time, extra: { type: 'recalled' } }]);
      }
    } else if (type === 'packet') {
      const at = gap();
      if (at === undefined) continue;
      const a = group ? someone() : pick([ME, people[0].id]);
      let packet = newPacket(pick(amounts), group ? people.length : 1);
      const openers = shuffle(ids.filter(id => id !== a && id !== ME));
      for (const id of openers) packet = openPacket(packet, id);
      insert(at, [{ sender: a, text: randomGreeting(prompt), extra: packet }, ...(openers.length ? [{ sender: openers[0], text: thanksFor(packet, openers[0]) }] : [])]);
    } else {
      const at = gap();
      if (at === undefined) continue;
      const a = someone(), idea = randomPoll(prompt);
      let poll = idea.extra;
      const voters = shuffle(ids.filter(id => id !== ME || a === ME));
      for (const id of voters) poll = vote(poll, pick(poll.options).id, id);
      insert(at, [{ sender: a, text: idea.text, extra: poll }, { sender: voters.find(v => v !== a)!, text: commentOn(poll) }]);
    }
  }
  return lines.flatMap((l, i) => [...(before.get(i) ?? []), swap.get(i) ?? l, ...(after.get(i) ?? [])]);
}

// ── 使用者傳出特別訊息後的反應 ──
/** say：說一句話；change：角色打開紅包或投票，改的是原本那則訊息。 */
export type Step = { who: string; say?: (m: RichMsg) => string; change?: (e: Extra) => Extra };
export function planReactions(m: RichMsg, people: Who[]): Step[] {
  const cast = shuffle(people), first = cast[0];
  if (!first) return [];
  switch (m.extra?.type) {
    case 'photo': {
      const scene = sceneById(m.extra.scene);
      const says = [...(scene ? saysOf(scene) : []), '這張拍得真好', '等等，讓我放大看', '這張我要存起來', '在哪裡拍的？', ...(scene ? [] : [...morePhotoSays, ...lastPhotoSays])];
      return cast.slice(0, 2).map(p => ({ who: p.id, say: () => fresh(says) }));
    }
    case 'packet': return [
      ...cast.map(p => ({ who: p.id, change: (e: Extra) => e.type === 'packet' ? openPacket(e, p.id) : e })),
      { who: first.id, say: x => x.extra?.type === 'packet' ? thanksFor(x.extra, first.id) : '' },
    ];
    case 'poll': return [
      ...cast.map(p => ({ who: p.id, change: (e: Extra) => e.type === 'poll' && !e.options.some(o => o.votes.includes(p.id)) ? vote(e, pick(e.options).id, p.id) : e })),
      { who: first.id, say: x => x.extra?.type === 'poll' ? commentOn(x.extra) : '' },
    ];
    case 'recalled': return [{ who: first.id, say: () => fresh(recallAsk) }];
    default: return [];
  }
}
export const afterOpening = () => fresh(afterMine);

// ── 即時回覆 ──
/** 把角色的一句回覆變成一到兩則訊息，多數時候維持原本的文字。 */
export function richReply(asked: string, reply: string, speaker: Who, people: Who[], formal: boolean): { text: string; extra?: Extra }[] {
  if (photoAsk.test(asked)) { const s = useScene(scenesFor(asked)[0] ?? sceneById('selfie')!); return [{ text: '', extra: { type: 'photo', scene: s.id } }, { text: fresh(photoIntro) }]; }
  if (voiceAsk.test(asked)) return [{ text: plain(reply), extra: { type: 'voice' } }];
  if (packetAsk.test(asked) && /發|給|要|拿|想|來/.test(asked)) return [{ text: randomGreeting(asked), extra: newPacket(pick(amounts), people.length) }];
  if (pollAsk.test(asked) && people.length > 1) {
    const idea = randomPoll(asked);
    return [{ text: idea.text, extra: vote(idea.extra, pick(idea.extra.options).id, speaker.id) }];
  }
  if (formal) return [{ text: reply }];
  const scene = showable(reply) ? sceneIn(reply) : undefined;
  if (scene && Math.random() < .3 && useScene(scene)) return [{ text: reply }, { text: '', extra: { type: 'photo', scene: scene.id } }];
  if (plain(reply).length >= 9 && Math.random() < .1) return [{ text: plain(reply), extra: { type: 'voice' } }];
  return [{ text: reply }];
}
