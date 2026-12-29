// 分岔劇情的解析與好感度計算。這個檔案沒有畫面，也不碰儲存空間。
import { traitsOf } from '../dialogue';
import { bondLines } from './bondLines';
import { scripts } from './scripts';
import { secrets } from './secrets';

export type Tone = '溫柔' | '行動' | '坦白' | '玩笑' | '冷靜' | '冷淡';
export type Option = { text: string; tone: Tone; delta: number; need: number; to: string; reply?: string };
export type Beat = { who: 'A' | 'B' | '='; text: string };
type Node = { beats: Beat[]; options: Option[]; ending?: { title: string; text: string } };
export type Story = { id: string; title: string; icon: string; kinds: string[]; intro: string; nodes: Record<string, Node>; /** 隱藏劇情才有 */ level?: number; trait?: string };

/** 進行中的劇情。跟著 Project 一起存，重新整理或切換聊天室後可以接著演。 */
export type StoryRun = { story: string; node: string; at: number; lead: string; second?: string; /** 選完選項後要先說的那句話 */ reply?: string };
/** 記在「我」選的那句話上，用來回到這個分岔重選。 */
export type Fork = { story: string; node: string; lead: string; second?: string; bonds?: Record<string, number> };
export type Ending = { story: string; title: string; text: string; /** 第幾個結局、共有幾個；隱藏劇情沒有 */ no?: number; total?: number };

export type Person = { id: string; name: string; bio: string };

function parse(source: string): Story[] {
  return source.trim().split(/^## /m).filter(Boolean).map(block => {
    const [head, ...rows] = block.trim().split('\n');
    const [id, title, icon, kinds, last] = head.split('|').map(x => x.trim());
    const level = /^(\d+)(?: (\w+))?$/.exec(last);
    const story: Story = { id, title, icon, kinds: kinds.split(' '), intro: level ? '' : last, nodes: {}, ...(level ? { level: Number(level[1]), trait: level[2] } : {}) };
    let node: Node | undefined;
    for (const raw of rows) {
      const row = raw.trim();
      if (!row) continue;
      if (row[0] === '@') { node = story.nodes[row.slice(1)] = { beats: [], options: [] }; continue; }
      if (!node) throw new Error(`劇本「${id}」的第一行必須是 @start`);
      const rest = row.slice(2).trim();
      if (row[0] === '>') {
        const [text, effect, to, reply] = rest.split('|').map(x => x.trim());
        const [, tone, delta, need] = /^(\S+) (-?\d+)(?: ♥(\d+))?$/.exec(effect) ?? [];
        if (!tone || !to) throw new Error(`劇本「${id}」的選項格式不對：${row}`);
        node.options.push({ text, tone: tone as Tone, delta: Number(delta), need: Number(need ?? 0), to, reply });
      } else if (row[0] === '!') {
        const [name, text] = rest.split('|').map(x => x.trim());
        node.ending = { title: name, text };
      } else node.beats.push({ who: row[0] as Beat['who'], text: rest });
    }
    return story;
  });
}

/** 內建第一批；其餘的由 library.ts 下載後用 addStories 補進來。 */
export const stories = parse(scripts);
export const secretStories = parse(secrets);
const byId = new Map([...stories, ...secretStories].map(s => [s.id, s]));
export function addStories(moreScripts: string[], moreSecrets: string[]) {
  const a = moreScripts.flatMap(parse), b = moreSecrets.flatMap(parse);
  stories.push(...a);
  secretStories.push(...b);
  [...a, ...b].forEach(s => byId.set(s.id, s));
}
export const storyOf = (id: string) => byId.get(id);
export const endingsOf = (s: Story) => Object.values(s.nodes).flatMap(n => n.ending ? [n.ending.title] : []);

/** 換上角色名字，[甲|乙] 隨機挑一個。 */
export const fill = (text: string, people: Person[], run: { lead: string; second?: string }) => text
  .replace(/\[([^\]]+)\]/g, (_, xs: string) => { const a = xs.split('|'); return a[Math.floor(Math.random() * a.length)]; })
  .replace(/\{A\}/g, people.find(p => p.id === run.lead)?.name ?? '對方')
  .replace(/\{B\}/g, people.find(p => p.id === run.second)?.name ?? '朋友');

/** 這個節點實際會演的內容；一對一聊天會略過 B 的台詞。 */
export function beatsOf(run: StoryRun): Beat[] {
  const beats = (storyOf(run.story)?.nodes[run.node]?.beats ?? []).filter(b => b.who !== 'B' || run.second);
  return run.reply ? [{ who: 'A', text: run.reply }, ...beats] : beats;
}

export const suits = (s: Story, kind?: string) => s.kinds.includes('*') || !kind || s.kinds.includes(kind);

// ── 好感度 ──
export const BOND_START = 20;
export const secretLevels = [40, 60, 80];
export const bondOf = (bonds: Record<string, number> | undefined, id: string) => bonds?.[id] ?? BOND_START;
export const bondName = (n: number) => n < 15 ? '有點冷淡' : n < 40 ? '普普通通' : n < 60 ? '聊得來' : n < 80 ? '很親近' : '無話不談';
export const addBond = (bonds: Record<string, number> | undefined, id: string, delta: number) => ({ ...bonds, [id]: Math.max(0, Math.min(100, bondOf(bonds, id) + delta)) });

const likes: Record<string, Tone[]> = {
  lively: ['玩笑', '行動'], caring: ['溫柔', '坦白'], rational: ['冷靜', '坦白'], deadpan: ['玩笑', '冷靜'], romantic: ['溫柔', '坦白'],
  adventurous: ['行動', '玩笑'], quiet: ['溫柔', '冷靜'], doer: ['行動', '坦白'], foodie: ['溫柔', '玩笑'], photo: ['溫柔', '冷靜'],
  sharp: ['玩笑', '坦白'], chuuni: ['行動', '玩笑'], late: ['溫柔', '玩笑'], sticker: ['玩笑', '溫柔'], mystery: ['冷靜', '坦白'],
};
/** 角色特別吃哪幾種語氣，由個性描述判斷，最多兩種。 */
export function likedTones(person: Person): Tone[] {
  const found = traitsOf(person.bio).flatMap(t => likes[t.id] ?? []);
  return [...new Set(found.length ? found : ['溫柔', '坦白'] as Tone[])].slice(0, 2);
}
export const optionDelta = (o: Option, person: Person) => o.delta + (o.delta > 0 && likedTones(person).includes(o.tone) ? 3 : 0);

const hurtful = /討厭你|滾|閉嘴|笨蛋|白癡|智障|醜八怪|去死|絕交|不想(理|看到)你|煩死了|你很煩/;
const chilly = /^(喔|哦|嗯|隨便|都可以|無所謂|不想|不要|關我什麼事|懶得.*)[。…～~.]*$/;
const warm = /謝謝|感謝|辛苦|加油|陪你|想你|喜歡你|愛你|你(好|真|最|很|超)(棒|好|厲害|可愛|貼心|溫柔|帥|美)|抱抱|別擔心|不要難過|生日快樂|對不起|抱歉/;
const curious = /你(呢|覺得|喜歡|想|今天|吃|還好|最近|有沒有|要不要|會不會).*|[？?]$/;
/** 自由聊天時，依使用者說的話加減好感。同一句話重複傳不會一直加。 */
export function chatDelta(text: string, mineBefore: string[]): number {
  if (hurtful.test(text)) return -5;
  if (chilly.test(text.trim())) return -1;
  if (mineBefore.slice(-12).includes(text)) return 0;
  return warm.test(text) ? 3 : curious.test(text) ? 2 : 1;
}

/** 自由聊天時，偶爾依好感度多說一句；這個聊天室說過的不再說。沒有要說就回傳空字串。 */
export function bondLine(bond: number, said: string[]): string {
  if (Math.random() > .22) return '';
  const left = bondLines[bond < 15 ? 0 : bond < 40 ? 1 : bond < 60 ? 2 : bond < 80 ? 3 : 4].filter(x => !said.includes(x));
  return left.length ? left[Math.floor(Math.random() * left.length)] : '';
}

/** 這位角色會說的隱藏劇情：每個門檻兩段，一段看個性或關係，一段是大家都可能說的。依聊天室和角色順序決定，不會每次都變。 */
export function secretsFor(people: Person[], id: string, kind?: string, projectId = ''): Story[] {
  const index = people.findIndex(p => p.id === id);
  const person = people[index];
  if (!person) return [];
  const seed = [...projectId].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  const traits = traitsOf(person.bio).map(t => t.id);
  return secretLevels.flatMap((level, i) => {
    const pool = secretStories.filter(s => s.level === level);
    const common = pool.filter(s => !s.trait && s.kinds.includes('*'));
    const personal = pool.filter(s => s.trait ? traits.includes(s.trait) : !!kind && s.kinds.includes(kind));
    const at = seed + index + i;
    const general = common[at % common.length];
    const own = personal.length ? personal[at % personal.length] : common[(at + Math.ceil(common.length / 2)) % common.length];
    return [general, own];
  });
}
