import { toPng } from 'html-to-image';
import { loadArt } from './rich/artStore';
import { isPhotoWall, type ThemeColors } from './theme';

export const LONG_IMAGE = '長圖';
export const exportRatios = ['9:16', '9:19.5', '9:21', LONG_IMAGE];

const PAGE_WIDTH = 390;
const PADDING = 16;
const GAP = 12;
const STATUS_HEIGHT = 22;

/** 一頁中的一段內容：第 row 則訊息，從 offset 開始顯示 height 高。 */
type Piece = { row: number; offset: number; height: number };

/** 依可用高度分頁，在訊息之間換頁；單則訊息比一頁還高時才切開。 */
export function paginate(heights: number[], available: number, gap = GAP): Piece[][] {
  const pages: Piece[][] = [];
  let page: Piece[] = [];
  let used = 0;
  const flush = () => {
    if (page.length) pages.push(page);
    page = [];
    used = 0;
  };
  heights.forEach((height, row) => {
    if (used && used + gap + height > available) flush();
    let offset = 0;
    while (height - offset > available) {
      pages.push([{ row, offset, height: available }]);
      offset += available;
    }
    const rest = height - offset;
    used += (used ? gap : 0) + rest;
    page.push({ row, offset, height: rest });
  });
  flush();
  return pages.length ? pages : [[]];
}

function makePage(source: HTMLElement, theme: ThemeColors, status: HTMLElement | null) {
  const page = document.createElement('div');
  page.className = 'chat-area export-page';
  page.style.cssText = source.style.cssText;
  page.dataset.photo = source.dataset.photo;
  Object.assign(page.style, {
    boxSizing: 'border-box', height: 'auto', minHeight: '0', width: `${PAGE_WIDTH}px`, padding: `${PADDING}px`, overflow: 'hidden',
    display: 'flex', flexDirection: 'column', gap: `${GAP}px`,
    backgroundAttachment: 'scroll', backgroundSize: 'cover', backgroundPosition: 'center',
  });
  page.style.backgroundColor = theme.bg;
  if (status) {
    const bar = status.cloneNode(true) as HTMLElement;
    Object.assign(bar.style, { flex: 'none', height: `${STATUS_HEIGHT}px`, margin: '0' });
    page.append(bar);
  }
  return page;
}

function makeRow(row: HTMLElement) {
  const clone = row.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.message-menu, .twist-actions').forEach(el => el.remove());
  Object.assign(clone.style, { flex: 'none', width: '100%', marginTop: '0', marginBottom: '0' });
  return clone;
}

/** 把聊天室排成圖片。固定比例會依長度分成一或多張，長圖則只有一張。 */
export async function renderChatImages(source: HTMLElement, theme: ThemeColors, ratio: string, showStatus: boolean) {
  if (source.querySelector('.scene-waiting')) {
    // 插圖還在下載就先等它，畫面更新後再截圖
    await loadArt();
    await new Promise(done => setTimeout(done, 100));
  }
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none';
  document.body.append(host);
  try {
    const rows = [...source.querySelectorAll<HTMLElement>(':scope > :not(.status-line, .typing-row, .fork-row)')];
    const status = showStatus ? source.querySelector<HTMLElement>(':scope > .status-line') : null;

    const full = makePage(source, theme, status);
    const fullRows = rows.map(makeRow);
    full.append(...fullRows);
    host.append(full);

    let pages = [full];
    let height = full.offsetHeight;
    if (ratio === LONG_IMAGE) {
      // 照片背景在長圖中依寬度重複，避免被放大到模糊
      if (isPhotoWall(theme.wall) && height > PAGE_WIDTH * 2.4) {
        Object.assign(full.style, { backgroundSize: '100% auto', backgroundPosition: 'top', backgroundRepeat: 'repeat-y' });
      }
    } else {
      const [w, h] = ratio.split(':').map(Number);
      height = (PAGE_WIDTH * h) / w;
      const available = height - PADDING * 2 - (status ? STATUS_HEIGHT + GAP : 0);
      const heights = fullRows.map(row => row.getBoundingClientRect().height);
      pages = paginate(heights, available).map(pieces => {
        const page = makePage(source, theme, status);
        page.style.height = `${height}px`;
        pieces.forEach(piece => {
          const row = makeRow(rows[piece.row]);
          if (piece.height >= heights[piece.row]) {
            page.append(row);
            return;
          }
          const slice = document.createElement('div');
          Object.assign(slice.style, { flex: 'none', height: `${piece.height}px`, overflow: 'hidden', display: 'flex', flexDirection: 'column' });
          row.style.marginTop = `-${piece.offset}px`;
          slice.append(row);
          page.append(slice);
        });
        return page;
      });
      host.replaceChildren(...pages);
    }

    const images: string[] = [];
    for (const page of pages) {
      images.push(await toPng(page, {
        width: PAGE_WIDTH, height, pixelRatio: ratio === LONG_IMAGE ? 2 : 3, backgroundColor: theme.bg,
      }));
    }
    return images;
  } finally {
    host.remove();
  }
}

export async function downloadImages(images: string[], name: string) {
  for (const [i, href] of images.entries()) {
    const a = document.createElement('a');
    a.href = href;
    a.download = images.length > 1 ? `${name}-${i + 1}.png` : `${name}.png`;
    a.click();
    // 連續下載太快時，瀏覽器可能會漏掉檔案
    if (i < images.length - 1) await new Promise(resolve => setTimeout(resolve, 350));
  }
}
