// 情境骰子與劇情轉折的素材庫。要加新點子，直接在陣列裡補一筆即可。

export type DiceKey = 'place' | 'relation' | 'event';
export type StoryRoll = Record<DiceKey, number>;
type Relation = { text: string; kind: string; people: number };

const places: string[] = [
  '深夜的便利商店', '颱風天的家裡', '誤點的末班高鐵上', '跨年夜的信義區街頭', '山上的露營區', '剛打烊的咖啡廳',
  '畢業典禮當天的校園', '婚禮會場的角落', '半夜的醫院候診區', '機場的登機門前', '夜市的雞排攤前', '搬家搬到一半的客廳',
  '停電的辦公大樓', '海邊的老民宿', '開學第一天的宿舍', '塞車的國道上',
];

// kind 對應創作頁的「對話類型」，people 是建議的人物數量。
const relations: Relation[] = [
  { text: '十年沒聯絡的國中死黨', kind: '好友', people: 2 },
  { text: '互相暗戀卻都不敢說的朋友', kind: '好友', people: 2 },
  { text: '剛和好的室友', kind: '好友', people: 2 },
  { text: '第一次約會的兩個人', kind: '情侶', people: 2 },
  { text: '遠距離戀愛的情侶', kind: '情侶', people: 2 },
  { text: '分手三個月的前任', kind: '情侶', people: 2 },
  { text: '從小吵到大的姊弟', kind: '家庭', people: 2 },
  { text: '很少聊天的爸爸和女兒', kind: '家庭', people: 2 },
  { text: '剛進公司的新人和毒舌前輩', kind: '同事', people: 2 },
  { text: '同時想離職的兩個同事', kind: '同事', people: 2 },
  { text: '第一次見面的網友們', kind: '群組', people: 4 },
  { text: '報告明天就要交的小組', kind: '群組', people: 4 },
  { text: '準備驚喜派對的一群朋友', kind: '群組', people: 5 },
  { text: '房東和總是遲繳房租的房客', kind: '其他', people: 2 },
  { text: '撿到手機的陌生人和失主', kind: '其他', people: 2 },
];

const events: string[] = [
  '發現彼此一直在追同一個人', '收到一封寄錯的告白信', '撿到一隻不肯離開的貓', '突然中了一百萬', '發現有人偷偷安排了這一切',
  '必須在一小時內編出同一個謊', '不小心把吐槽對方的截圖傳給本人', '接到一通來自未來的電話', '發現其中一個人明天就要出國',
  '找到一張二十年前的合照', '打賭輸的人要說出一個祕密', '發現錢包和鑰匙都不見了', '同時夢到一模一樣的夢', '被誤認成當紅偶像',
  '為了最後一份鹹酥雞吵了起來', '發現有個祕密其實大家早就知道', '決定來一場說走就走的旅行', '收到一個沒有署名的包裹',
  '被迫假裝是一對夫妻', '發現對方就是自己匿名聊了半年的人',
];

const pools = { place: places, relation: relations, event: events };
const randomExcept = (size: number, current?: number) => {
  if (current === undefined) return Math.floor(Math.random() * size);
  return (current + 1 + Math.floor(Math.random() * (size - 1))) % size;
};

/** 重擲沒有鎖住的骰子；重擲的骰子保證和上一次不同。 */
export function rollStory(previous?: StoryRoll, locked: DiceKey[] = []): StoryRoll {
  const next = (key: DiceKey) =>
    previous && locked.includes(key) ? previous[key] : randomExcept(pools[key].length, previous?.[key]);
  return { place: next('place'), relation: next('relation'), event: next('event') };
}

export function describeStory(roll: StoryRoll) {
  const relation = relations[roll.relation];
  return {
    place: places[roll.place],
    relation: relation.text,
    event: events[roll.event],
    kind: relation.kind,
    people: relation.people,
    prompt: `${places[roll.place]}，${relation.text}${events[roll.event]}`,
  };
}

type Twist = { text: string; reactions: string[] };

export const twists: Twist[] = [
  { text: '整個城市突然大停電', reactions: ['等等，我這邊整個黑掉了！你那邊也是嗎？', '我現在用手機手電筒在找蠟燭', '往窗外看，連路燈都沒了，有點毛'] },
  { text: '有人把這段對話截圖傳到公開群組了', reactions: ['……誰傳的？我手機一直跳通知', '完蛋，我媽也在那個群組裡', '先別慌，我們統一一下說法'] },
  { text: '一位失聯多年的朋友突然傳來訊息', reactions: ['你絕對猜不到剛剛誰密我', '他只打了一句「好久不見」，我手在抖', '我該回嗎？你幫我想第一句話'] },
  { text: '門鈴響了，門口卻沒有人，只有一個箱子', reactions: ['我家門口有個箱子，上面寫著我的名字', '搖起來有聲音……我不敢開', '你先別掛，陪我開箱'] },
  { text: '有人說溜嘴，藏了很久的祕密曝光了', reactions: ['等一下，你剛剛說什麼？', '所以這件事你早就知道了？', '好，那我也有一件事要坦白'] },
  { text: '時間倒轉了十分鐘，只有一個人記得', reactions: ['這句話你剛剛說過了，你不記得嗎？', '我沒有在開玩笑，你接下來會打噴嚏', '這次我們換個選擇試試看'] },
  { text: '發票開獎，手上那張對中了頭獎', reactions: ['你先坐好，我要跟你說一件事', '我對了五次，號碼真的一樣', '當初說好中獎要平分的，還算數嗎？'] },
  { text: '其實有人一直就在附近看著', reactions: ['你今天是不是穿藍色外套？', '不要回頭，我就在你後面那桌', '本來想給你驚喜，結果我先笑場了'] },
  { text: '一隻會說話的貓闖了進來', reactions: ['你聽我說，我家貓剛剛開口了', '牠叫我把罐罐交出來，語氣超差', '牠還說牠認識你，你解釋一下'] },
  { text: '原定的計畫被臨時取消了', reactions: ['剛收到通知，全部取消了', '我東西都準備好了欸……', '不然我們自己來辦，搞不好更好玩'] },
  { text: '氣象局發布特報，暴雨十分鐘後抵達', reactions: ['我衣服還晾在外面！', '你現在人在哪？先找地方躲', '看這個雲，今天大概回不去了'] },
  { text: '有人收到一張寫著今天日期的舊紙條', reactions: ['我在舊書裡翻到一張紙條，日期是今天', '這個字跡……怎麼看都是你的', '上面寫「不要答應他」，是指什麼？'] },
  { text: '手機電量只剩下 1%', reactions: ['我只剩 1%，重點先講', '如果我突然消失，就去老地方找我', '其實我一直想跟你說——'] },
  { text: '前任突然出現在同一個地方', reactions: ['救命，我前任剛剛走進來', '他看到我了，他走過來了', '你現在馬上打給我，假裝有急事'] },
  { text: '有人宣布下個月要搬去國外', reactions: ['我下個月就要搬走了，一直不知道怎麼開口', '本來想當面說的，對不起', '走之前，我們把沒做的事都做一做吧'] },
  { text: '一個陌生帳號加入聊天，說「我都知道了」', reactions: ['這個人是誰？你認識嗎？', '他剛剛傳了一張我們的照片給我', '先別回他，我覺得他在套話'] },
  { text: '剛剛那句話，其實傳錯人了', reactions: ['等等，那句不是要傳給你的！', '你看到了對不對……已讀就是看到了', '好吧，既然你都看到了，我就直說'] },
  { text: '某人被選中參加實境節目，攝影機已經在拍', reactions: ['不要問為什麼，表現自然一點', '現在有三台攝影機對著我', '你剛剛說的話可能會播出喔'] },
  { text: '所有人的記憶少了一天', reactions: ['昨天是星期幾？我完全想不起來', '我相簿裡有昨天的照片，但我沒印象', '照片裡有你，你也不記得嗎？'] },
  { text: '有人終於鼓起勇氣告白了', reactions: ['我不想再裝沒事了，我喜歡你', '你不用現在回答，我只是想讓你知道', '你可以說句話嗎？我心臟快停了'] },
];

/** 優先挑這個聊天室還沒出現過的轉折，全部用完才會重複。 */
export function pickTwist(usedTexts: string[]): Twist {
  const fresh = twists.filter(t => !usedTexts.includes(t.text));
  const last = usedTexts[usedTexts.length - 1];
  const pool = fresh.length ? fresh : twists.filter(t => t.text !== last);
  return pool[Math.floor(Math.random() * pool.length)];
}

/** 換掉一個轉折，緊接在後面的原有反應也換成新轉折的台詞；使用者改寫過的訊息不動。 */
export function replaceTwist<M extends { id: string; text: string }>(messages: M[], id: string, next: Twist): M[] {
  const at = messages.findIndex(m => m.id === id);
  const old = twists.find(t => t.text === messages[at]?.text);
  return messages.map((m, i) => {
    if (i === at) return { ...m, text: next.text };
    const line = i - at - 1;
    return at >= 0 && line >= 0 && old?.reactions[line] === m.text ? { ...m, text: next.reactions[line] } : m;
  });
}
