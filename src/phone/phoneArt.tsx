// 手機畫面的扁平插圖：桌布與 App 圖示。全部是內嵌 SVG。
import type { DayPart } from './clock';

const INK = '#22354A', BRAND = '#007A85', SOFT = '#BDEBE8', SUN = '#FFDB4D', CORAL = '#FF7D78', PAPER = '#FFFFFF';

/** 海邊桌布。天空顏色跟著時段換，由 phone.css 的 data-part 決定。 */
export function Wallpaper({ part, big = false }: { part: DayPart; big?: boolean }) {
  return <div className={`wallpaper ${big ? 'big' : ''}`} data-part={part} aria-hidden="true">
    {big && part === 'night' && <svg className="wp-stars" viewBox="0 0 390 420" preserveAspectRatio="xMidYMin slice" fill="currentColor">
      {[[40, 70], [150, 250], [336, 96], [366, 170], [24, 190], [210, 330], [66, 300], [345, 270], [120, 380], [300, 370]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 2 : 3.5}/>)}
    </svg>}
    <svg className="wp-sea" viewBox="0 0 390 300" preserveAspectRatio="xMidYMin slice">
      {part === 'night'
        ? <path className="wp-sun" d="M262 6a52 52 0 1 0 46 76 42 42 0 0 1-46-76z"/>
        : <circle className="wp-sun" cx={part === 'morning' ? 104 : part === 'dusk' ? 286 : 250} cy={part === 'day' ? 62 : 92} r="52"/>}
      <g className="wp-cloud"><path d="M44 62a11 11 0 0 1 11-11 16 16 0 0 1 31-1 12 12 0 0 1 12 12z"/><path d="M322 34a9 9 0 0 1 9-9 13 13 0 0 1 25-1 10 10 0 0 1 10 10z"/></g>
      <path className="wp-sea1" d="M0 104c33-9 65-9 98 0s65 9 97 0 65-9 98 0 65 9 97 0v196H0z"/>
      {big && <g className="wp-whale"><path d="M150 152c10-26 50-30 72-6 10-2 17-9 21-17 6 11 4 23-2 30 6 6 8 15 4 23-8-6-15-9-23-9-25 15-61 9-72-21z"/><circle cx="172" cy="150" r="3" fill={INK}/><path d="M178 122c0-9-10-7-10-15M182 122c0-9 10-7 10-15" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round"/></g>}
      <path className="wp-sea2" d="M0 172c33-9 65-9 98 0s65 9 97 0 65-9 98 0 65 9 97 0v128H0z"/>
      <path className="wp-sea3" d="M0 236c33 9 65 9 98 0s65-9 97 0 65 9 98 0 65-9 97 0v64H0z"/>
    </svg>
  </div>;
}

export type IconKind = 'create' | 'chat' | 'themes' | 'saved' | 'solo' | 'group' | 'daily' | 'feed' | 'story' | 'cast' | 'search' | 'lock';
const tiles: Record<IconKind, string> = {
  create: SUN, chat: BRAND, themes: '#DCCDF6', saved: CORAL, solo: PAPER, group: SUN, daily: BRAND, feed: '#FFC7D6', story: '#DCCDF6', cast: CORAL, search: PAPER, lock: INK,
};
/** App 圖示，60×60 的色塊加上小插圖。 */
export function AppIcon({ kind }: { kind: IconKind }) {
  return <svg viewBox="0 0 60 60" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <rect width="60" height="60" fill={tiles[kind]}/>
    {kind === 'create' && <><g transform="rotate(45 30 30)"><rect x="26" y="21" width="8" height="30" rx="4" fill={INK}/><rect x="26" y="21" width="8" height="8" rx="3" fill={PAPER}/></g><path fill={PAPER} d="M40 9l2.500 7 7 2.500-7 2.500-2.500 7-2.500-7-7-2.500 7-2.500z"/><path fill={CORAL} d="M19 13l1.600 4.400 4.400 1.600-4.400 1.600L19 25l-1.600-4.400L13 19l4.400-1.600z"/></>}
    {kind === 'chat' && <><path fill={PAPER} d="M20 12h20a10 10 0 0 1 10 10v10a10 10 0 0 1-10 10H29l-9 7v-7a10 10 0 0 1-10-10V22a10 10 0 0 1 10-10z"/><circle cx="23" cy="26" r="2.600" fill={INK}/><circle cx="37" cy="26" r="2.600" fill={INK}/><path stroke={INK} strokeWidth="2.600" d="M26 32c2.500 3 5.500 3 8 0"/></>}
    {kind === 'themes' && <><circle cx="24" cy="23" r="11" fill={CORAL}/><circle cx="37" cy="25" r="11" fill={SUN}/><circle cx="30" cy="37" r="11" fill={BRAND}/></>}
    {kind === 'saved' && <><rect x="15" y="11" width="30" height="38" rx="5" fill={PAPER}/><path fill={INK} d="M23 11h14v22l-7-6-7 6z"/><rect x="21" y="39" width="18" height="4" rx="2" fill={SOFT}/></>}
    {kind === 'solo' && <><circle cx="30" cy="23" r="10" fill="#F3BD97"/><path fill={INK} d="M19 23c0-9 5-13 11-13s11 4 11 13c-5 0-9-2-11-6-2 4-6 6-11 6z"/><path fill={BRAND} d="M12 52c0-11 8-16 18-16s18 5 18 16z"/><circle cx="26.500" cy="25" r="1.400" fill={INK}/><circle cx="33.500" cy="25" r="1.400" fill={INK}/></>}
    {kind === 'group' && <><circle cx="17" cy="26" r="7" fill={PAPER}/><path fill={PAPER} d="M5 48c0-8 5-12 12-12s12 4 12 12z"/><circle cx="43" cy="26" r="7" fill={CORAL}/><path fill={CORAL} d="M31 48c0-8 5-12 12-12s12 4 12 12z"/><circle cx="30" cy="22" r="9" fill={INK}/><path fill={INK} d="M15 52c0-11 6-16 15-16s15 5 15 16z"/></>}
    {kind === 'daily' && <><rect x="13" y="13" width="24" height="34" rx="4" fill={SOFT} transform="rotate(-12 25 30)"/><rect x="24" y="13" width="24" height="34" rx="4" fill={PAPER} transform="rotate(9 36 30)"/><path fill={SUN} d="M37 21l3 6 6.500 1-4.700 4.500 1.100 6.500-5.900-3-5.900 3 1.100-6.500-4.700-4.500 6.500-1z"/></>}
    {kind === 'feed' && <><rect x="11" y="13" width="38" height="34" rx="6" fill={PAPER}/><circle cx="39" cy="23" r="4.500" fill={SUN}/><path fill={BRAND} d="M11 42l12-14 9 9 6-5 11 9a6 6 0 0 1-6 6H17a6 6 0 0 1-6-5z"/><path fill={CORAL} d="M46 40c-2-5-10-4-10 2 0 5 6 8 10 12 4-4 10-7 10-12 0-6-8-7-10-2z"/></>}
    {kind === 'story' && <><path stroke={INK} strokeWidth="5" d="M30 48V36c0-8-13-6-13-16M30 36c0-8 13-6 13-16"/><circle cx="17" cy="17" r="6.500" fill={CORAL}/><circle cx="43" cy="17" r="6.500" fill={BRAND}/><circle cx="30" cy="47" r="5" fill={PAPER}/></>}
    {kind === 'cast' && <><rect x="11" y="15" width="38" height="31" rx="6" fill={PAPER}/><circle cx="22" cy="27" r="5" fill={INK}/><path fill={INK} d="M14 40c0-5 3-7 8-7s8 2 8 7z"/><rect x="34" y="24" width="10" height="4" rx="2" fill={SUN}/><rect x="34" y="32" width="10" height="4" rx="2" fill={SOFT}/></>}
    {kind === 'search' && <><circle cx="27" cy="27" r="12" fill={SOFT} stroke={BRAND} strokeWidth="5"/><path stroke={INK} strokeWidth="6" d="M37 37l10 10"/></>}
    {kind === 'lock' && <><path stroke={PAPER} strokeWidth="5" d="M21 28v-6a9 9 0 0 1 18 0v6"/><rect x="15" y="27" width="30" height="22" rx="6" fill={SUN}/><circle cx="30" cy="36" r="3" fill={INK}/><path stroke={INK} strokeWidth="3" d="M30 37v5"/></>}
  </svg>;
}
