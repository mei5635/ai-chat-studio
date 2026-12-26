// 角色個性小測驗的題目與結果。每個選項替兩個面向加減分，總分決定八種角色類型。

type Axis = 'talk' | 'warm' | 'dream';
type Scores = Record<Axis, number>;
type Option = { text: string; score: Partial<Scores> };
export type QuizResult = { type: string; line: string; name: string; emoji: string; bio: string; color: string };

/** 正負分別代表：愛聊／安靜、溫柔／毒舌、浪漫／理性。 */
export const questions: { ask: string; options: Option[] }[] = [
  { ask: '半夜兩點，朋友傳來「睡了嗎」。他會？', options: [
    { text: '秒回，然後聊到天亮', score: { talk: 1, warm: 1 } },
    { text: '「沒睡，但你最好有重要的事」', score: { talk: 1, warm: -1 } },
    { text: '回一句「怎麼了？」，安靜聽他說', score: { talk: -1, warm: 1 } },
    { text: '看到了，明天再回', score: { talk: -1, warm: -1 } },
  ] },
  { ask: '突然多出一天假，他會怎麼過？', options: [
    { text: '揪一群人，車開到哪算哪', score: { talk: 1, dream: 1 } },
    { text: '早就排好行程表，還會傳給大家', score: { talk: 1, dream: -1 } },
    { text: '一個人去看海，寫幾句日記', score: { talk: -1, dream: 1 } },
    { text: '把家裡整理好，補完進度', score: { talk: -1, dream: -1 } },
  ] },
  { ask: '朋友失戀了，他的第一句話是？', options: [
    { text: '「下一個會更好，我有預感」', score: { warm: 1, dream: 1 } },
    { text: '「先吃飯，我買過去給你」', score: { warm: 1, dream: -1 } },
    { text: '「這種爛劇本，下一集就換男主角了」', score: { warm: -1, dream: 1 } },
    { text: '「我早就跟你說過了」', score: { warm: -1, dream: -1 } },
  ] },
  { ask: '群組裡吵起來了，他會？', options: [
    { text: '丟一張貼圖，努力把大家逗笑', score: { talk: 1, warm: 1 } },
    { text: '加入戰局，而且吵得最大聲', score: { talk: 1, warm: -1 } },
    { text: '私訊每個人，確認大家還好', score: { talk: -1, warm: 1 } },
    { text: '默默把通知關掉', score: { talk: -1, warm: -1 } },
  ] },
  { ask: '撿到一張藏寶圖，他覺得？', options: [
    { text: '是命運！現在就出發', score: { talk: 1, dream: 1 } },
    { text: '先查紙張年份，再報告給大家聽', score: { talk: 1, dream: -1 } },
    { text: '偷偷收好，每天晚上拿出來看', score: { talk: -1, dream: 1 } },
    { text: '應該是廣告傳單', score: { talk: -1, dream: -1 } },
  ] },
];

export const quirkQuestion = {
  ask: '最後，選一個他改不掉的小習慣',
  options: ['三句不離美食', '很愛講冷笑話', '每次都遲到五分鐘', '走到哪拍到哪', '愛用貼圖回話', '凡事都要先占卜'],
};

type Profile = { type: string; line: string; bio: string; color: string; names: string[]; emojis: string[] };

// 索引由三個面向組成：愛聊 4、溫柔 2、浪漫 1。
const profiles: Profile[] = [
  { type: '冷面觀察家', line: '「我只說一次，聽好。」', bio: '安靜理性、話少又毒舌，但觀察力驚人', color: '#c9d5f8', names: ['阿墨', '若寒', '冷冷'], emojis: ['🤖', '🧑🏻‍💻', '🧔🏻'] },
  { type: '神祕夜行者', line: '「有些事，月亮知道就好。」', bio: '安靜神祕、有點中二，毒舌裡藏著浪漫', color: '#d7c5ff', names: ['夜宵', '玄月', '小魘'], emojis: ['🧛', '👻', '🧙'] },
  { type: '安靜守護者', line: '「到家傳個訊息給我。」', bio: '慢熟話少、理性可靠，默默照顧身邊的人', color: '#c5e9d1', names: ['阿森', '安安', '小岩'], emojis: ['🧔🏻', '👩🏻', '🐶'] },
  { type: '溫柔夢想家', line: '「我昨天夢到你了，是好夢。」', bio: '慢熟害羞、溫柔浪漫，喜歡把小事寫成詩', color: '#ffc2d1', names: ['小霧', '芽芽', '晚星'], emojis: ['🐰', '👧🏻', '👩🏻‍🦰'] },
  { type: '毒舌軍師', line: '「聽我的，雖然你不會聽。」', bio: '健談理性、毒舌但心軟，總有一套計畫', color: '#b8d8ff', names: ['諸葛珊', '阿銳', '老K'], emojis: ['🦊', '🧑🏻', '👩🏻'] },
  { type: '混亂製造機', line: '「我有一個很糟的主意，走！」', bio: '活潑愛聊、毒舌又搞笑，腦袋裡全是怪點子', color: '#ffd2c4', names: ['阿爆', '皮皮', '旋風'], emojis: ['👽', '🐱', '👦🏻'] },
  { type: '全能班長', line: '「大家都到了嗎？我點個名。」', bio: '熱心愛聊、理性可靠，愛操心每一個人', color: '#d9e9bd', names: ['曉晴', '阿正', '小芳'], emojis: ['👩🏻', '👵🏻', '🧑🏻'] },
  { type: '人間小太陽', line: '「今天也超值得慶祝的！」', bio: '活潑愛聊、溫柔浪漫，相信每天都有好事', color: '#ffe2af', names: ['陽陽', '小橘', '朵朵'], emojis: ['👧🏻', '🐶', '👦🏻'] },
];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
// 同分時隨機決定，讓同一組答案也可能遇到相近的角色。
const leans = (score: number) => score === 0 ? Math.random() < 0.5 : score > 0;

export function quizResult(answers: number[], quirk: string): QuizResult {
  const total: Scores = { talk: 0, warm: 0, dream: 0 };
  answers.forEach((answer, i) => {
    for (const [axis, value] of Object.entries(questions[i].options[answer].score)) total[axis as Axis] += value;
  });
  const p = profiles[(leans(total.talk) ? 4 : 0) + (leans(total.warm) ? 2 : 0) + (leans(total.dream) ? 1 : 0)];
  return { type: p.type, line: p.line, name: pick(p.names), emoji: pick(p.emojis), bio: `${p.bio}，${quirk}`, color: p.color };
}
