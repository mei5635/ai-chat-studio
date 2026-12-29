// 鎖定畫面上的假訊息。素材一行一則，依時段分組；any 任何時間都會用到。
// 收到訊息的人可能是任何角色，所以不要寫出性別、職業或特定關係。
import { castPool, type Person } from '../people';
import type { DayPart } from './clock';

const lines: Record<DayPart | 'any', string> = {
  morning: `
早安！你起床了沒？還是只有鬧鐘起床了
今天的雲長得好像一隻趴著的狗
我買早餐多買了一份，你要嗎
剛剛在路上看到一個人，背影超像你
昨晚夢到你欠我一碗豆花
起床第一件事就是傳訊息給你，感不感動
我今天居然比鬧鐘早醒，請為我鼓掌
你今天出門記得帶傘，我的膝蓋說會下雨
早餐店阿姨問我你怎麼沒來
我泡了咖啡，然後忘記放咖啡粉
今天的目標是準時吃午餐，你呢
公車剛剛從我面前開走，司機還對我笑
我把兩隻不同的襪子穿出門了，不准笑
早上的風好舒服，你開窗了嗎
醒來發現手機壓在臉下面一整晚
你昨天說的那件事，我想了一個晚上`,
  day: `
你午餐吃什麼？給我一點靈感
我現在很想睡，但是眼睛不能閉
剛剛有人請喝飲料，我幫你也點了一杯
下午三點了，該有人帶頭吃點心
你在忙嗎？不忙的話我要講八卦了
我剛剛對著自動門揮手，它沒有開
路過你喜歡的那家店，今天竟然沒排隊
我把水壺忘在家裡，現在非常想念它
幫我選一個：珍奶還是冬瓜茶
剛剛開會我一直在想晚餐
今天太陽好大，我快變成烤地瓜了
你知道嗎，我剛剛差點跟陌生人說愛你
我發現一個超適合發呆的地方，下次帶你去
有件事想問你，但是你不能笑我
我中了發票！兩百塊！我們發了
窗外有隻鳥一直看著我，牠是不是認識我`,
  dusk: `
下班下課了沒？今天的夕陽超好看
快看窗外，天空是橘子汽水的顏色
晚餐想吃火鍋的請舉手，我先舉
我在回家路上，車上的人都睡著了
你今天過得怎麼樣？我想聽長的版本
剛剛經過夜市，香味一直叫我的名字
今天辛苦了，晚上不准再想工作
我買了兩份雞排，猜猜另一份是誰的
等等要不要出去走走？我已經穿好鞋了
路燈剛好在我經過的時候亮了，超像電影
我站在冰箱前面十分鐘了，救我
今天發生一件超扯的事，你坐好聽我說
回家的路上撿到一片很漂亮的葉子，留給你
你到家了嗎？到了跟我說一聲
晚餐煮太多了，你家還有空的胃嗎
剛剛有一隻貓陪我走了整條巷子`,
  night: `
你睡了沒？我有一個小問題
今天的月亮很圓，你抬頭看一下
我只是想說晚安，但又想多聊五分鐘
肚子餓了，請阻止我打開泡麵
剛剛看了恐怖片，你可以陪我講話嗎
你還醒著吧？我看到你上線了
我突然想到你三年前講的那個笑話，笑到現在
睡不著，我在數羊，羊都睡了
明天要早起，所以我決定現在開始追劇
我寫了一段很長的話給你，然後刪掉了
外面好安靜，好像全世界只剩我們醒著
如果明天放假，你第一件事想做什麼
我剛剛整理相簿，找到一張你的醜照
欸，你有沒有聽到樓上在彈鋼琴
你先別睡，我講完這件事就好
今天有一瞬間很想打電話給你`,
  any: `
欸欸欸，在嗎？很重要
你先不要問為什麼，回答我：左邊還是右邊
我剛剛是不是傳錯人了
你猜我現在在哪裡
我有一個好消息和一個更好的消息
幫我保密，這件事只有你知道
我做了一個決定，你要支持我
你上次說的那家店叫什麼名字
有人跟我問起你，我說你最近很紅
我想到一個超棒的點子，只差一個人幫忙
你欠我的那個答案，想好了嗎
我學會一個新的魔術，但是硬幣不見了
你最近是不是有事情瞞著我
剛剛聽到一首歌，第一句就想到你
我撿到一把鑰匙，不知道能開哪一扇門
緊急狀況！你家有沒有膠帶
我們是不是很久沒有好好聊天了
給你三秒鐘，說出現在最想去的地方
你看到訊息的時候，請給我一個表情符號
我不小心把群組名稱改成你的名字了
可以借我你的運氣嗎？明天就還
我打賭你現在正躺著
有東西要給你，但是要你自己來拿
剛剛那個電話不是我打的，千萬別回撥`,
};
const of = (key: DayPart | 'any') => lines[key].trim().split('\n');

const KEY = 'acs-pings-recent';
const shuffle = <T,>(xs: T[]): T[] => xs.map(x => ({ x, k: Math.random() })).sort((a, b) => a.k - b.k).map(o => o.x);

export type Ping = { id: string; who: Person; text: string };

/** 挑幾位角色各傳一句話。聊過天的角色優先，最近看過的句子排到最後；busy 是正在演劇情、先別打擾的角色。 */
export function rollPings(everyFriend: Person[], part: DayPart, busy: string[] = [], count = 3): Ping[] {
  const friends = everyFriend.filter(p => !busy.includes(p.id));
  let recent: string[] = [];
  try { const saved = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(saved)) recent = saved; } catch { /* 當作沒看過 */ }
  const seen = (t: string) => recent.includes(t) ? 1 : 0;
  const texts = [...shuffle(of(part)).sort((a, b) => seen(a) - seen(b)).slice(0, count - 1), ...shuffle(of('any')).sort((a, b) => seen(a) - seen(b))];
  const known = shuffle([...new Map(friends.map(p => [p.id, p])).values()]).slice(0, count - 1);
  const rest = shuffle(castPool.filter(p => !busy.includes(p.id) && !friends.some(f => f.id === p.id)));
  const pings = shuffle([...known, ...rest].slice(0, count)).map((who, i) => ({ id: `ping-${i}-${who.id}`, who, text: texts[i] }));
  try { localStorage.setItem(KEY, JSON.stringify([...pings.map(p => p.text), ...recent].slice(0, 60))); } catch { /* 存不了就算了 */ }
  return pings;
}
