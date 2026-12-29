// 文字以外的訊息種類。全部放在 Msg 的選填欄位 extra，沒有 extra 的舊訊息照原樣顯示。
// Msg.text 的意義：照片是說明文字、語音是逐字稿、已收回是原文、紅包是祝福語、投票是題目。
export type PollOption = { id: string; text: string; votes: string[] };
export type Packet = { type: 'packet'; amount: number; count: number; opened: { by: string; amount: number }[] };
export type Poll = { type: 'poll'; options: PollOption[] };
/** scene 是內建插圖；photo 是存在 IndexedDB 的照片編號；裝置不支援 IndexedDB 時才把圖直接放在 src。 */
export type Photo = { type: 'photo'; scene?: string; photo?: string; src?: string; w?: number; h?: number };
export type Voice = { type: 'voice'; hideText?: boolean };
export type Live = Photo | Voice | Packet | Poll;
export type Extra = Live | { type: 'recalled'; was?: Live };
export type RichKind = Live['type'];
export type RichMsg = { id: string; sender: string; text: string; time: string; read?: boolean; twist?: boolean; extra?: Extra };

/** 預覽、搜尋、作品列表用的一行文字。 */
export function summaryOf(m: { text: string; extra?: Extra }): string {
  switch (m.extra?.type) {
    case 'photo': return `[照片]${m.text ? ` ${m.text}` : ''}`;
    case 'voice': return `[語音] ${m.text}`;
    case 'packet': return `[紅包] ${m.text}`;
    case 'poll': return `[投票] ${m.text}`;
    case 'recalled': return '訊息已收回';
    default: return m.text;
  }
}

export const voiceSeconds = (text: string) => Math.min(60, Math.max(2, Math.round(text.length / 3.5)));

export const recall = (m: RichMsg): Extra => m.extra?.type === 'recalled' ? m.extra : { type: 'recalled', was: m.extra };
export const unrecall = (m: RichMsg): Live | undefined => m.extra?.type === 'recalled' ? m.extra.was : m.extra;

/** 某人打開紅包。金額隨機分，最後一位拿剩下的；至少一元。 */
export function openPacket(p: Packet, by: string): Packet {
  const left = p.count - p.opened.length;
  if (left < 1 || p.opened.some(o => o.by === by)) return p;
  const rest = p.amount - p.opened.reduce((n, o) => n + o.amount, 0);
  const most = Math.max(1, Math.min(rest - (left - 1), Math.floor(rest / left * 2)));
  const amount = left === 1 ? rest : 1 + Math.floor(Math.random() * most);
  return { ...p, opened: [...p.opened, { by, amount }] };
}

/** 單選投票：再點同一項就取消。 */
export const vote = (p: Poll, option: string, by: string): Poll => ({
  ...p,
  options: p.options.map(o => ({
    ...o,
    votes: o.id === option && !o.votes.includes(by) ? [...o.votes, by] : o.votes.filter(v => v !== by),
  })),
});
/** 票數最高的選項；同票或沒人投就回傳空字串。 */
export function leader(p: Poll): string {
  const top = Math.max(...p.options.map(o => o.votes.length));
  const best = p.options.filter(o => o.votes.length === top);
  return top > 0 && best.length === 1 ? best[0].text : '';
}
