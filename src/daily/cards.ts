// 每日抽卡的角色與小挑戰。要加新角色，在 cards 補一筆即可，圖鑑會自動多一格。
// bio 請用 dialogue/material.ts 的 traits 認得的關鍵字，角色說話才會有個性。
import type { Person } from '../people';
import { mostCards, mostChallenges } from './cardsMost';
import { moreCards, moreChallenges } from './cardsMore';
import { rollScene } from '../storyIdeas';

export type Card = Person & { title: string; style: string; hello: string; rare?: boolean };

export const cards: Card[] = [
  { id: 'card-otter', name: '波波', emoji: '🦦', title: '水族館午睡冠軍', bio: '安靜溫柔又貼心，隨時隨地都能漂著睡著', color: '#c3ebf4', style: '自然', hello: '我剛睡醒，手上還抱著一顆石頭。你要不要先看看它？' },
  { id: 'card-penguin', name: '冰塊', emoji: '🐧', title: '南極脫口秀新人', bio: '冷面笑匠，愛講冷笑話，自己從來不笑', color: '#b8d8ff', style: '搞笑', hello: '我準備了一個笑話，但現場溫度太高，怕它融化。' },
  { id: 'card-dolphin', name: '阿浪', emoji: '🐬', title: '海灣廣播電台主持人', bio: '活潑外向、話多愛聊，消息比海流還快', color: '#a8e1ef', style: '八卦', hello: '各位聽眾早安午安晚安！今天的頭條就是你！' },
  { id: 'card-octopus', name: '八寶', emoji: '🐙', title: '一人辦公室負責人', bio: '點子很多、講求效率，八隻手都在忙不同的事', color: '#ffc7d6', style: '搞笑', hello: '等我一下，我有三隻手在打字，兩隻手在泡茶。好了，請說。' },
  { id: 'card-astronaut', name: '星野', emoji: '👩🏻‍🚀', title: '太空站夜班值勤員', bio: '冒險又好奇，熟悉科技，最想念地球的雨聲', color: '#dccdf6', style: '自然', hello: '地球你好，這裡訊號延遲三秒。所以我如果慢慢回，不是在生氣。' },
  { id: 'card-chef', name: '火哥', emoji: '👨🏻‍🍳', title: '深夜食堂老闆', bio: '熱血的料理人，相信沒有一碗湯解決不了的事', color: '#ffd2c4', style: '自然', hello: '先坐。你這個表情我看多了，今天是湯麵的表情。' },
  { id: 'card-auntie', name: '阿滿姨', emoji: '👵🏻', title: '巷口情報站站長', bio: '熱心愛操心，整條巷子的事都知道', color: '#ffe2af', style: '八卦', hello: '哎唷你來得正好，我跟你說，但是你不可以跟別人說。' },
  { id: 'card-captain', name: '老船長', emoji: '👴🏻', title: '退休的遠洋船長', bio: '冒險一輩子，神祕又愛說故事，每次版本都不同', color: '#bdebe8', style: '戲劇化', hello: '年輕人，我上次看到這種天色，是三十年前遇到大海怪的那晚。' },
  { id: 'card-singer', name: 'Luna', emoji: '👩🏻‍🎤', title: '只唱給月亮聽的歌手', bio: '浪漫的文青，會把聊天內容寫進歌詞', color: '#d7c5ff', style: '曖昧', hello: '你剛剛走過來的節奏，剛好是我副歌缺的那一拍。' },
  { id: 'card-doctor', name: '白博士', emoji: '👨🏻‍🔬', title: '發明了三百個沒用的東西', bio: '理性認真卻很健忘，常常忘記自己發明了什麼', color: '#e9e3d8', style: '搞笑', hello: '你來得剛好！我需要一位助手，或是一位證人。' },
  { id: 'card-fox', name: '小九', emoji: '🦊', title: '山腳神社實習生', bio: '傲嬌又毒舌，嘴上嫌麻煩，其實什麼都幫', color: '#ffd8b0', style: '搞笑', hello: '我只是剛好路過而已，不是在等你。對，路過了兩個小時。' },
  { id: 'card-cat', name: '咪店長', emoji: '🐱', title: '便利商店大夜班店長', bio: '高冷寡言，觀察力驚人，只收罐罐當小費', color: '#ffdb4d', style: '自然', hello: '歡迎光臨。你昨天也是這個時間來，也是這個表情。' },
  { id: 'card-vampire', name: '德古', emoji: '🧛', title: '怕黑的吸血鬼', bio: '有點中二又害羞，睡覺一定要開小夜燈', color: '#ffc2d1', style: '戲劇化', hello: '黑夜是我的王國……等等，走廊的燈是你關的嗎？可以打開嗎？' },
  { id: 'card-ghost', name: '透透', emoji: '👻', title: '上班第一天的菜鳥鬼', bio: '內向害羞又心軟，每次嚇人都先道歉', color: '#e7dcf9', style: '自然', hello: '哇！……不好意思，有嚇到你嗎？我可以重來一次嗎？' },
  { id: 'card-robot', name: '七號', emoji: '🤖', title: '正在學習開玩笑的機器人', bio: '理性嚴謹，最近正在研究什麼叫做幽默', color: '#c9d5f8', style: '搞笑', hello: '你好。根據統計，此時說一個笑話可提升好感百分之十二。哈。哈。' },
  { id: 'card-kid', name: '小皮', emoji: '👦🏻', title: '小學三年級的發問大王', bio: '好奇又活潑，一個問題後面還有十個問題', color: '#d9e9bd', style: '搞笑', hello: '你好！你幾歲？你會後空翻嗎？為什麼大人都說等一下？' },
  { id: 'card-nurse', name: '曉夜', emoji: '👩🏻‍⚕️', title: '急診室的定海神針', bio: '溫柔冷靜，照顧所有人，就是忘記吃晚餐', color: '#cdeee9', style: '自然', hello: '先深呼吸。好，再一次。現在可以慢慢告訴我發生什麼事了。' },
  { id: 'card-photographer', name: '快門', emoji: '👱🏻', title: '專拍路人背影的攝影師', bio: '安靜浪漫，走到哪拍到哪，相簿裡全是背影', color: '#f3d2ec', style: '曖昧', hello: '別回頭，三秒就好。……好了，這張是今天最好的一張。' },
  { id: 'card-turtle', name: '龜叔', emoji: '🐢', title: '永遠在路上的快遞員', bio: '每次都遲到，個性成熟溫柔，堅持慢慢來', color: '#c5e9d1', style: '自然', hello: '您好，您三年前訂的包裹，今天準時送到了。' },
  { id: 'card-owl', name: '咕嚕', emoji: '🦉', title: '凌晨三點的占卜師', bio: '神祕又古怪，占卜很準，但都是無關緊要的事', color: '#e6d3bd', style: '戲劇化', hello: '我看到了……你今天左腳會先踏出門。準不準？' },
  { id: 'card-dragon', name: '焰焰', emoji: '🐉', title: '吃素的惡龍', bio: '傲嬌的吃貨，守護的寶藏其實是一座菜園', color: '#a6e0b8', style: '戲劇化', hello: '站住！擅闖者必須……幫我試吃今天的番茄。', rare: true },
  { id: 'card-mermaid', name: '泡泡', emoji: '🧜🏻‍♀️', title: '第一次用手機的人魚', bio: '好奇又浪漫，對陸地上的一切都有問題', color: '#8fdcd6', style: '曖昧', hello: '這個會發光的貝殼，真的可以聽到你的聲音嗎？', rare: true },
  { id: 'card-alien', name: '嗶嗶', emoji: '👽', title: '來地球研究珍珠奶茶的外星人', bio: '古怪又好奇，喜歡用貼圖溝通，正在寫地球報告', color: '#d2f0a8', style: '搞笑', hello: '地球人，我有一個重要問題：半糖是哪一半？', rare: true },
  { id: 'card-whale', name: '五十二', emoji: '🐋', title: '頻率跟別人不同的鯨魚', bio: '安靜又感性，唱了很多年，終於有人聽見', color: '#9fc9ef', style: '曖昧', hello: '……你聽得到我？真的嗎？那我可以唱久一點嗎？', rare: true },
  ...moreCards,
  ...mostCards,
];

const challenges = [
  '在對話裡偷偷用上「彩虹」這個詞', '連續三則訊息都用問句', '想辦法讓對方講出一個祕密', '假裝你完全忘記昨天的事', '用一句話讓場面變尷尬',
  '只用五個字以內的句子回三次', '稱讚對方一個奇怪的優點', '把話題帶到早餐', '提議一個很糟的計畫，並說服對方', '用「其實我」開頭說一句話',
  '在最後一句前都不要說出真正的目的', '假裝你們是第一次見面', '讓對方幫你取一個綽號', '把今天的天氣說成一個預兆', '堅持一件明顯不對的事',
  '講一個只有你們兩個懂的暗號', '在對話中按一次「轉折」', '至少道歉一次，理由越小越好', '把一件小事講成世界末日', '用一則訊息替今天取個標題',
  ...moreChallenges,
  ...mostChallenges,
];

export type Draw = { date: string; cardId: string; place: string; event: string; challenge: string; projectId?: string };

const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const KEY = 'acs-daily';

export const cardOf = (id: string) => cards.find(c => c.id === id);
/** 用裝置當地的日期，過了午夜就能再抽。 */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** 由新到舊。讀不到或格式不對時當作還沒抽過。 */
export function loadDraws(): Draw[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((d: Draw) => d && typeof d.date === 'string' && cardOf(d.cardId)) : [];
  } catch { return []; }
}
export function saveDraws(draws: Draw[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(draws)); return true; } catch { return false; }
}

/** 先抽還沒收集到的角色，全部收集完才會重複；稀有角色的機率是一般的三分之一。 */
export function drawCard(past: Draw[], date = dayKey()): Draw {
  const owned = new Set(past.map(d => d.cardId));
  const fresh = cards.filter(c => !owned.has(c.id));
  const pool = fresh.length ? fresh : cards.filter(c => c.id !== past[0]?.cardId);
  const card = pick(pool.flatMap(c => c.rare ? [c] : [c, c, c]));
  const recent = past.slice(0, 120).map(d => d.challenge);
  return { date, cardId: card.id, ...rollScene(past.slice(0, 360)), challenge: pick(challenges.filter(c => !recent.includes(c))) };
}

export const toPerson = ({ id, name, emoji, bio, color }: Card): Person => ({ id, name, emoji, bio, color });
/** 和情境骰子同一種句型，對話引擎才認得出發生了什麼事。 */
export const promptOf = (draw: Draw, card: Card) => `${draw.place}，我和${card.name}${draw.event}`;
