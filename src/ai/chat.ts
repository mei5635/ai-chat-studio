// 把聊天室變成給 Gemini 的提示，再把回覆整理成一則一則的訊息。
import { bondName, bondOf } from '../story/engine';
import type { Person } from '../people';
import { summaryOf, type Extra } from '../rich/types';
import { AiError, askGemini } from './gemini';

type Msg = { id: string; sender: string; text: string; time: string; extra?: Extra };
export type Room = { name: string; people: Person[]; formerPeople?: Person[]; messages: Msg[]; kind?: string; style?: string; bonds?: Record<string, number> };
export type AiLine = { sender: string; text: string };

const RECENT = 40, LINE_MAX = 300, REPLY_MAX = 200;
const code = (i: number) => `p${i + 1}`;
const clip = (s: string, n: number) => s.length > n ? `${s.slice(0, n)}…` : s;

function rules(room: Room, emoji: boolean): string {
  const cast = room.people.map((p, i) => `- ${code(i)}：${p.name}。個性：${p.bio || '沒有特別設定'}。和「我」的關係：${bondName(bondOf(room.bonds, p.id))}`).join('\n');
  return `你在一個虛構聊天 app 裡扮演角色，和使用者（稱為「我」）用通訊軟體聊天。
聊天室：${room.name}${room.kind ? `（${room.kind}）` : ''}
角色：
${cast}

寫法：
- 用台灣人平常傳訊息的繁體中文，簡短口語，一則通常 5 到 35 個字，可以分成兩則傳。
- 先回應「我」剛說的內容，問什麼就答什麼，記得前面聊過的事，不要重複說過的句子。
- 每個角色的語氣要符合個性，彼此聽得出差別。不要每次都用問句結尾。
- 對話風格：${room.style ?? '自然'}。${emoji ? '偶爾加一個 Emoji，不要每則都加。' : '不要用 Emoji。'}
- 只寫訊息內容，不要加名字、引號、括號動作或旁白，也不要替「我」說話。
- 沒有真的查資料，不要編造店家、新聞、價格等現實資訊當成事實。
- 內容維持普遍級。「我」如果認真提到想傷害自己，先放下劇情，溫柔關心，並提到可以撥打 1925 安心專線。

只輸出 JSON：{"messages":[{"who":"p1","text":"訊息內容"}]}，who 用上面的角色代號。`;
}

function transcript(room: Room, messages: Msg[]): string {
  const everyone = [...room.people, ...(room.formerPeople ?? [])];
  return messages.slice(-RECENT).map(m => {
    const who = m.sender === 'me' ? '我' : m.sender === 'system' ? '（旁白）' : everyone.find(p => p.id === m.sender)?.name ?? '某人';
    return `${who}：${clip(summaryOf(m).replace(/\s*\n\s*/g, ' '), LINE_MAX)}`;
  }).join('\n');
}

const schemaFor = (people: Person[], most: number) => ({
  type: 'object', required: ['messages'],
  properties: { messages: { type: 'array', minItems: 1, maxItems: most, items: {
    type: 'object', required: ['who', 'text'],
    properties: { who: { type: 'string', enum: people.map((_, i) => code(i)) }, text: { type: 'string' } },
  } } },
});

/** 模型偶爾會多寫名字或整句引號，這裡去掉；認不得的角色和空白訊息不要。 */
export function readLines(data: unknown, people: Person[], most: number): AiLine[] {
  const list = (data as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list)) return [];
  return list.flatMap((x: { who?: unknown; text?: unknown }) => {
    const person = people.find((_, i) => code(i) === x?.who);
    if (!person || typeof x.text !== 'string') return [];
    let text = x.text.trim();
    for (const mark of ['：', ':']) if (text.startsWith(person.name + mark)) text = text.slice(person.name.length + 1).trim();
    text = text.replace(/^「([^「」]*)」$/, '$1').trim();
    return text ? [{ sender: person.id, text: clip(text, REPLY_MAX) }] : [];
  }).slice(0, most);
}

async function ask(room: Room, people: Person[], messages: Msg[], emoji: boolean, most: number, task: string): Promise<AiLine[]> {
  const data = await askGemini({ system: rules(room, emoji), prompt: `目前的對話：\n${transcript(room, messages)}\n\n${task}`, schema: schemaFor(room.people, most) });
  const lines = readLines(data, room.people, most).filter(l => people.some(p => p.id === l.sender));
  if (!lines.length) throw new AiError('busy');
  return lines;
}

/** 回覆「我」最後一則訊息。群組一次寫好所有人的回覆，只用一次額度。 */
export const aiReply = (room: Room, emoji: boolean) => room.people.length > 1
  ? ask(room, room.people, room.messages, emoji, 4, '「我」剛傳了最後一則。請選 1 到 3 位最可能接話的角色，依時間順序寫出接下來的 1 到 4 則訊息。被點名的人要先回；角色之間也可以互相接話。')
  : ask(room, room.people, room.messages, emoji, 2, '「我」剛傳了最後一則。請寫出角色接下來的 1 到 2 則訊息。');

/** 重寫某一則。只看它之前的對話，並避開原本的說法。發話者是「我」或已移除的角色時不適用。 */
export async function aiRewrite(room: Room, id: string, emoji: boolean): Promise<string> {
  const index = room.messages.findIndex(m => m.id === id), old = room.messages[index];
  const at = room.people.findIndex(p => p.id === old?.sender);
  if (at < 0) throw new AiError('busy');
  const lines = await ask(room, [room.people[at]], room.messages.slice(0, index), emoji, 1, `請替 ${code(at)}（${room.people[at].name}）寫接下來的一則訊息。不要和這個版本相同或相似：${clip(old.text, LINE_MAX)}`);
  return lines[0].text;
}

/** 測試金鑰：真的寫一句話，順便確認整條路都通。 */
export async function aiHello(key: string): Promise<string> {
  const people: Person[] = [{ id: 'mei', name: '小美', emoji: '', bio: '活潑又貼心', color: '' }];
  const data = await askGemini({ system: rules({ name: '試聊', people, messages: [] }, true), prompt: '「我」剛打開 AI 模式。請寫一句打招呼的訊息。', schema: schemaFor(people, 1) }, key);
  const line = readLines(data, people, 1)[0];
  if (!line) throw new AiError('busy');
  return line.text;
}
