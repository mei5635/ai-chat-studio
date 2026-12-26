// 情境骰子與劇情轉折的素材庫。要加新點子，直接在陣列裡補一筆即可。

export type DiceKey = 'place' | 'relation' | 'event';
export type StoryRoll = Record<DiceKey, number>;
type Relation = { text: string; kind: string; people: number };

const places: string[] = [
  '深夜的便利商店', '颱風天的家裡', '誤點的末班高鐵上', '跨年夜的信義區街頭', '山上的露營區', '剛打烊的咖啡廳',
  '畢業典禮當天的校園', '婚禮會場的角落', '半夜的醫院候診區', '機場的登機門前', '夜市的雞排攤前', '搬家搬到一半的客廳',
  '停電的辦公大樓', '海邊的老民宿', '開學第一天的宿舍', '塞車的國道上',
  '凌晨四點的早餐店', '下大雨的公車站', '卡在半空中的摩天輪', '快打烊的書店', '百貨公司的試衣間外', '故障的電梯裡',
  '元旦清晨的山頂', '廟口的算命攤前', '只剩兩個位子的電影院', '過年的外婆家', '演唱會的搖滾區', '半夜的洗衣店',
  '沒有訊號的登山步道', '剛開幕的甜點店', '關門後的水族館', '週一早上的會議室',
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
  { text: '每天一起上學的青梅竹馬', kind: '好友', people: 2 },
  { text: '從網路遊戲認識的隊友', kind: '好友', people: 2 },
  { text: '約好一起減肥的損友', kind: '好友', people: 2 },
  { text: '交往滿七年的情侶', kind: '情侶', people: 2 },
  { text: '剛吵完架的小倆口', kind: '情侶', people: 2 },
  { text: '瞞著大家交往的兩個人', kind: '情侶', people: 2 },
  { text: '感情很好的婆婆和媳婦', kind: '家庭', people: 2 },
  { text: '十年沒回家的哥哥和妹妹', kind: '家庭', people: 2 },
  { text: '一起長大的表兄弟姊妹', kind: '家庭', people: 4 },
  { text: '座位相鄰卻只用訊息聊天的同事', kind: '同事', people: 2 },
  { text: '即將退休的主管和實習生', kind: '同事', people: 2 },
  { text: '一起值夜班的三個人', kind: '同事', people: 3 },
  { text: '準備參加比賽的樂團成員', kind: '群組', people: 4 },
  { text: '同一棟公寓的鄰居們', kind: '群組', people: 5 },
  { text: '算命師和半信半疑的客人', kind: '其他', people: 2 },
];

const events: string[] = [
  '發現彼此一直在追同一個人', '收到一封寄錯的告白信', '撿到一隻不肯離開的貓', '突然中了一百萬', '發現有人偷偷安排了這一切',
  '必須在一小時內編出同一個謊', '不小心把吐槽對方的截圖傳給本人', '接到一通來自未來的電話', '發現其中一個人明天就要出國',
  '找到一張二十年前的合照', '打賭輸的人要說出一個祕密', '發現錢包和鑰匙都不見了', '同時夢到一模一樣的夢', '被誤認成當紅偶像',
  '為了最後一份鹹酥雞吵了起來', '發現有個祕密其實大家早就知道', '決定來一場說走就走的旅行', '收到一個沒有署名的包裹',
  '被迫假裝是一對夫妻', '發現對方就是自己匿名聊了半年的人',
  '不小心拿錯彼此的行李箱', '抽到一張寫著「今天別回家」的籤', '收到十年前寄給自己的信', '發現監視器拍到不該出現的人',
  '突然被通知要上台表演', '決定交換身分過一天', '找到一把打不開任何門的鑰匙', '發現大家都忘了其中一個人的生日',
  '接到陌生小孩打來的求救電話', '必須照顧一隻脾氣很差的鸚鵡', '不小心把告白傳到群組', '發現這間店明天就要歇業',
  '答應幫忙卻完全不知道要做什麼', '撿到一本寫滿預言的筆記本', '打賭誰能一整天不說謊', '突然聽懂了動物說話',
  '發現對方偷偷學會了自己的家鄉菜', '遇到長得一模一樣的陌生人', '決定把多年前的誤會講清楚', '被困在同一天裡一直重複',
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
  { text: '門突然反鎖了，誰也出不去', reactions: ['我轉了三次，真的打不開', '你有帶鑰匙嗎？拜託說有', '好，先看看窗戶，不要慌'] },
  { text: '有人發現自己認錯人了', reactions: ['等等，你不是我以為的那個人', '難怪你一直聽不懂我在說什麼', '那……我們要重新自我介紹嗎？'] },
  { text: '一輛黑色轎車停在樓下，已經等了一小時', reactions: ['我從窗簾縫看，車窗是暗的', '剛剛有人下車，抬頭看了一眼', '你最近有得罪誰嗎？'] },
  { text: '廣播突然念出了其中一個人的名字', reactions: ['剛剛那個是你的名字吧？', '我聽到了，全場都在轉頭', '快去服務台，我陪你'] },
  { text: '有人承認，這一切都是他安排的', reactions: ['你說什麼？從頭到尾都是？', '所以那天的巧合也不是巧合', '我該生氣還是該感動，給我一分鐘'] },
  { text: '冰箱裡少了一樣很重要的東西', reactions: ['我的蛋糕不見了，那是要送人的', '叉子還是濕的，兇手沒走遠', '現在開始，每個人說明自己剛剛在哪'] },
  { text: '一封辭職信被不小心寄出去了', reactions: ['我按到傳送了，我只是在練習寫', '收回來得及嗎？已經顯示已讀', '既然這樣……也許就是天意'] },
  { text: '有人在直播，而大家都入鏡了', reactions: ['後面那個人在直播，我們在畫面裡', '留言開始討論你的髮型了', '笑一個，現在有三千人在看'] },
  { text: '天空出現了奇怪的光', reactions: ['你快看外面，那不是飛機', '它停住了，它是不是在看我們', '我錄下來了，可是影片裡什麼都沒有'] },
  { text: '原本的約定，有人偷偷加了一條', reactions: ['合約最下面那行字，你有看到嗎', '字這麼小，根本是故意的', '好吧，規則都定了，那就玩到底'] },
  { text: '下雪了，在不可能下雪的地方', reactions: ['你伸手，這是真的雪', '我住這裡二十年，從來沒看過', '先別管為什麼，出來打雪仗'] },
  { text: '一個小孩走過來，喊其中一個人「爸爸」', reactions: ['他在叫你嗎？他在看你耶', '我不認識他，我發誓', '先問他叫什麼名字，慢慢來'] },
  { text: '找到一張地圖，終點就在腳下', reactions: ['你往下看，我們站的地方就是那個叉', '地板敲起來是空的', '我去找工具，你不要踩太大力'] },
  { text: '有人說出了三年來的真正理由', reactions: ['所以你當初不是討厭我', '三年，你忍了三年才說', '謝謝你終於講了，我需要坐一下'] },
  { text: '比賽規則臨時更改，剩下十分鐘', reactions: ['剛公布的，剩下十分鐘', '我們準備的全部用不上了', '那就亂來吧，亂來是我們的強項'] },
  { text: '外送員送來一份沒有人點的大餐', reactions: ['我沒點，你點的嗎？', '單子上寫「給最需要的人」', '先吃再查，菜會冷掉'] },
  { text: '有人的手機自動播放了一段錄音', reactions: ['那是我的聲音，什麼時候錄的？', '拜託關掉，拜託', '來不及了，最重要的那句大家都聽到了'] },
  { text: '一位老人說，他等這群人等了五十年', reactions: ['他叫得出我們每個人的名字', '他手上那張照片，是今天的我們', '你先聽他說完，我覺得他沒有惡意'] },
  { text: '所有的時鐘同時停了', reactions: ['我的手錶、牆上的鐘，全都停了', '外面的車也不動了，只有我們能動', '抓好我，不要走散'] },
  { text: '抽獎結果出爐，中獎的人不在現場', reactions: ['他們念的是你的號碼', '快跑，還有三分鐘就作廢', '我幫你喊住主持人，你從右邊衝'] },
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
