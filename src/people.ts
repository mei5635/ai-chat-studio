export type Person = { id: string; name: string; emoji: string; bio: string; color: string };

/** 內建角色。AI 創作依人數從前面取用，動態牆則全部都會登場。 */
export const castPool: Person[] = [
  { id: 'mei', name: '小美', emoji: '👩🏻', bio: '活潑又貼心，喜歡分享生活小事', color: '#ffc2d1' },
  { id: 'an', name: '阿哲', emoji: '🧑🏻', bio: '理性可靠，偶爾冷面笑匠', color: '#b8d8ff' },
  { id: 'yu', name: '小雨', emoji: '👧🏻', bio: '浪漫派，總是想到有趣點子', color: '#d7c5ff' },
  { id: 'kai', name: '阿凱', emoji: '🧑🏻‍💻', bio: '點子很多，喜歡科技與冒險', color: '#c5e9d1' },
  { id: 'ting', name: '婷婷', emoji: '👩🏻‍🦰', bio: '觀察細膩，總能照顧大家', color: '#ffe2af' },
  { id: 'bo', name: '小博', emoji: '🧑🏻', bio: '安靜慢熟，熟了很愛講冷笑話', color: '#ffd2c4' },
  { id: 'lin', name: '林林', emoji: '👩🏻', bio: '行動派，說走就走', color: '#d9e9bd' },
  { id: 'hao', name: '阿豪', emoji: '🧔🏻', bio: '熱心開朗，最會找美食', color: '#c9d5f8' },
  { id: 'ning', name: '小寧', emoji: '👧🏻', bio: '浪漫派，喜歡拍照記錄生活', color: '#f3d2ec' },
  { id: 'ru', name: '小如', emoji: '👩🏻‍🎨', bio: '手作控，總能把小事變得有趣', color: '#cdeee9' },
];

/** 只住在動態牆的常駐角色，讓每種個性的貼文都有人發。 */
export const neighbors: Person[] = [
  { id: 'n-qing', name: '阿青', emoji: '👩🏻‍💼', bio: '毒舌又傲嬌，嘴上嫌棄卻從不缺席', color: '#cdeee9' },
  { id: 'n-yan', name: '炎炎', emoji: '👦🏻', bio: '熱血的動漫迷，隨時準備覺醒', color: '#ffb8ad' },
  { id: 'n-man', name: '慢半拍', emoji: '👨🏻', bio: '拖延又健忘，永遠在找鑰匙', color: '#d9e9bd' },
  { id: 'n-tu', name: '圖圖', emoji: '👧🏼', bio: '表情包收藏家，一張圖勝過千言萬語', color: '#ffe2af' },
  { id: 'n-xing', name: '星姐', emoji: '👩🏻‍🎤', bio: '迷占卜和星座，靈感特別多', color: '#d7c5ff' },
  { id: 'n-dou', name: '豆花', emoji: '👨🏻‍🍳', bio: '愛吃也愛下廚，三餐之外還有三餐', color: '#ffd2c4' },
  { id: 'n-guang', name: '阿光', emoji: '👱🏻', bio: '走到哪拍到哪，底片永遠不夠', color: '#b8d8ff' },
  { id: 'n-mo', name: '默默', emoji: '👩🏻', bio: '話少的社恐，內心戲非常多', color: '#dff0f2' },
  { id: 'n-leng', name: '冷叔', emoji: '👴🏻', bio: '冷笑話大師，自己從來不笑', color: '#c9d5f8' },
  { id: 'n-chong', name: '小衝', emoji: '👩🏻‍🦱', bio: '急性子的行動派，想到就做', color: '#ffc2d1' },
];
