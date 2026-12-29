import type { CSSProperties } from 'react';

export type ThemeColors = { bg: string; sent: string; received: string; color: string; wall: string };

const toRgb = (hex: string): [number, number, number] | null => {
  const h = expandHex(hex).slice(1);
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};

/** #fff → #ffffff。<input type="color"> 只接受六位數色碼。 */
export function expandHex(hex: string) {
  return /^#[0-9a-f]{3}$/i.test(hex) ? `#${[...hex.slice(1)].map(c => c + c).join('')}` : hex;
}

const luminance = (rgb: [number, number, number]) => {
  const [r, g, b] = rgb.map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: [number, number, number], b: [number, number, number]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** 優先用主題的文字色；和底色太接近、看不清楚時，改用深色或白色。 */
export function readableText(background: string, preferred: string) {
  const bg = toRgb(background);
  const text = toRgb(preferred);
  if (!bg || !text || contrast(bg, text) >= 3) return preferred;
  return contrast(bg, [34, 34, 34]) >= contrast(bg, [255, 255, 255]) ? '#222222' : '#ffffff';
}

export const isPhotoWall = (wall: string) => wall.startsWith('url(');

/** 聊天室背景，聊天室、主題預覽與匯出共用。 */
export function wallStyle(theme: ThemeColors): CSSProperties {
  return {
    backgroundColor: theme.bg,
    // 舊作品存的是漸層背景，統一改用純色
    backgroundImage: theme.wall.includes('gradient(') ? 'none' : theme.wall,
    color: readableText(theme.bg, theme.color),
    // 照片固定在視窗裡，不會被長對話拉大
    ...(isPhotoWall(theme.wall) ? { backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll' } : {}),
  };
}

/** 舊版存下的背景重新整理後就失效（blob 網址），換回可用的背景。 */
export function repairWall<T extends ThemeColors>(theme: T, fallbackWall: string): T {
  return theme.wall.includes('blob:') ? { ...theme, wall: fallbackWall } : theme;
}

/** 把圖片縮小成 JPEG data URL，並回傳縮小後的寬高。 */
export async function shrinkImage(file: File, maxSide: number, quality: number) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    await img.decode();
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { src: canvas.toDataURL('image/jpeg', quality), w: canvas.width, h: canvas.height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** 把上傳的背景圖縮小成可存進 localStorage 的 data URL。 */
export async function photoToWall(file: File, maxSide = 1280): Promise<string> {
  return `url("${(await shrinkImage(file, maxSide, 0.82)).src}")`;
}
