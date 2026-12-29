// 扁平插圖：角色頭像、首頁主視覺、各頁頁首小圖。全部是內嵌 SVG，沒有外部圖片。
type AvatarPerson = { id: string; name: string; emoji: string; color: string };
type HairStyle = 'long' | 'bob' | 'short' | 'bun' | 'curly' | 'spiky' | 'tails';
type Face = { hair: HairStyle; hairColor: string; shirt: string; skin: string; glasses?: boolean; beard?: boolean };

const INK = '#22354A', BRAND = '#007A85', SOFT = '#BDEBE8', SUN = '#FFDB4D', SKY = '#A8E1EF', CORAL = '#FF7D78', PAPER = '#FFFFFF';
const FAIR = '#FFD9BF', WARM = '#F3BD97';
const BLACK = '#2B2A33', BROWN = '#6B4030', RED = '#B4532F';

// 內建角色各有固定長相；emoji 被改掉後就改用 emoji 對應的長相。
const CAST: Record<string, { emoji: string; face: Face }> = {
  mei: { emoji: '👩🏻', face: { hair: 'long', hairColor: BLACK, shirt: CORAL, skin: FAIR } },
  an: { emoji: '🧑🏻', face: { hair: 'short', hairColor: BLACK, shirt: BRAND, skin: WARM, glasses: true } },
  yu: { emoji: '👧🏻', face: { hair: 'tails', hairColor: BROWN, shirt: SUN, skin: FAIR } },
  kai: { emoji: '🧑🏻‍💻', face: { hair: 'spiky', hairColor: BLACK, shirt: SUN, skin: WARM } },
  ting: { emoji: '👩🏻‍🦰', face: { hair: 'curly', hairColor: RED, shirt: BRAND, skin: FAIR } },
  bo: { emoji: '🧑🏻', face: { hair: 'bob', hairColor: BROWN, shirt: SKY, skin: FAIR, glasses: true } },
  lin: { emoji: '👩🏻', face: { hair: 'bun', hairColor: BLACK, shirt: PAPER, skin: WARM } },
  hao: { emoji: '🧔🏻', face: { hair: 'short', hairColor: BROWN, shirt: CORAL, skin: WARM, beard: true } },
  ning: { emoji: '👧🏻', face: { hair: 'bob', hairColor: BLACK, shirt: BRAND, skin: FAIR } },
};
const isHuman = (emoji: string) => /[\u{1F466}-\u{1F469}\u{1F471}\u{1F474}-\u{1F475}\u{1F9D1}-\u{1F9D4}]/u.test(emoji);
function faceOf({ id, emoji }: AvatarPerson): Face | null {
  if (CAST[id]?.emoji === emoji) return CAST[id].face;
  if (!isHuman(emoji)) return null;
  const known = Object.values(CAST).find(c => c.emoji === emoji);
  if (known) return known.face;
  const n = [...emoji].reduce((sum, ch) => sum + ch.codePointAt(0)!, 0);
  const female = /[👧👩👵]/u.test(emoji);
  const styles: HairStyle[] = female ? ['long', 'bob', 'bun', 'curly', 'tails'] : ['short', 'spiky', 'bob'];
  return {
    hair: styles[n % styles.length],
    hairColor: /[👴👵]/u.test(emoji) ? '#B9C4BF' : [BLACK, BROWN, RED][n % 3],
    shirt: [CORAL, BRAND, SUN, SKY][n % 4],
    skin: n % 2 ? WARM : FAIR,
    beard: /🧔/u.test(emoji),
  };
}

function HairBack({ hair, hairColor }: Face) {
  switch (hair) {
    case 'long': return <path fill={hairColor} d="M11 22a13 13 0 0 1 26 0v18H11z" />;
    case 'bob': return <path fill={hairColor} d="M10.5 22a13.5 13.5 0 0 1 27 0v8a3 3 0 0 1-3 3h-21a3 3 0 0 1-3-3z" />;
    case 'bun': return <g fill={hairColor}><circle cx="24" cy="7" r="5" /><circle cx="24" cy="21" r="12" /></g>;
    case 'curly': return <g fill={hairColor}><circle cx="15" cy="16" r="6.5" /><circle cx="24" cy="11.5" r="7" /><circle cx="33" cy="16" r="6.5" /><circle cx="12.5" cy="25" r="6" /><circle cx="35.5" cy="25" r="6" /><circle cx="14" cy="33" r="5" /><circle cx="34" cy="33" r="5" /></g>;
    case 'tails': return <g fill={hairColor}><circle cx="24" cy="20" r="12" /><ellipse cx="9" cy="27" rx="4.5" ry="8" /><ellipse cx="39" cy="27" rx="4.5" ry="8" /></g>;
    default: return <path fill={hairColor} d="M12.5 25v-4a11.5 11.5 0 0 1 23 0v4z" />;
  }
}
function HairFront({ hair, hairColor }: Face) {
  switch (hair) {
    case 'long': return <path fill={hairColor} d="M14 23c0-9 5-12 10-12s10 3 10 12c-5 0-9-2-11-6-1 3-4 6-9 6z" />;
    case 'bob': case 'tails': return <path fill={hairColor} d="M14 21.500c0-7 4-10.5 10-10.500s10 3.5 10 10.500z" />;
    case 'spiky': return <path fill={hairColor} d="M12.5 21 11 12l6 2 1-7 6 5 5-6 2 7 6-1-1.5 9-4-3-3.5 2.5-4-3-4 3-3.5-2.500z" />;
    case 'short': return <path fill={hairColor} d="M13.5 21c0-7 4-11 11-11 6 0 10 4 10 11-3 0-5-1.5-6-4-3 2.5-8 4-15 4z" />;
    default: return <path fill={hairColor} d="M14 21c0-7 4-10 10-10s10 3 10 10c-3-.5-6-2-8-4.5-3 2.5-7 4-12 4.500z" />;
  }
}
/** 半身像，座標在 48×48 內，可直接放進其他 SVG。 */
function Bust({ face }: { face: Face }) {
  return <g>
    <HairBack {...face} />
    <path fill={face.shirt} d="M6 50c0-9 7-14 18-14s18 5 18 14z" />
    <path fill={face.skin} d="M20 30h8v7a4 4 0 0 1-8 0z" />
    <circle cx="24" cy="23.5" r="10" fill={face.skin} />
    {face.beard && <path fill={face.hairColor} d="M14 24c2 2 4 3 10 3s8-1 10-3c0 7-4 11.5-10 11.500S14 31 14 24z" />}
    <HairFront {...face} />
    <circle cx="20" cy="24.5" r="1.3" fill={INK} /><circle cx="28" cy="24.5" r="1.3" fill={INK} />
    {face.glasses && <g fill="none" stroke={INK} strokeWidth="1.2"><circle cx="20" cy="24.5" r="3.4" /><circle cx="28" cy="24.5" r="3.4" /><path d="M23.4 24.500h1.2" /></g>}
    <path d="M21.5 29.300c1.5 1.5 3.5 1.5 5 0" fill="none" stroke={face.beard ? PAPER : INK} strokeWidth="1.3" strokeLinecap="round" />
  </g>;
}

/** 角色頭像。人物類 emoji 畫成扁平插圖，其他 emoji（動物、物品）照原樣顯示。 */
export function Avatar({ person }: { person?: AvatarPerson }) {
  if (!person) return null;
  const face = faceOf(person);
  return <span className="avatar" style={{ background: person.color }} role="img" aria-label={person.name}>
    {face ? <svg viewBox="0 0 48 48" aria-hidden="true"><Bust face={face} /></svg> : <span className="avatar-emoji">{person.emoji}</span>}
  </span>;
}
/** 群組疊放前兩位成員，單人聊天室只顯示一位。 */
export function ProjectAvatar({ people, group }: { people: AvatarPerson[]; group: boolean }) {
  return group && people.length > 1
    ? <span className="avatar-pair"><Avatar person={people[1]} /><Avatar person={people[0]} /></span>
    : <Avatar person={people[0]} />;
}

/** 首頁主視覺：兩個朋友在海邊聊天。上緣的波浪接首頁的粉色塊，下緣接白底。 */
export function HeroArt() {
  return <svg className="hero-art" viewBox="0 0 390 236" preserveAspectRatio="xMidYMax slice" role="img" aria-label="兩個朋友在海邊聊天的插圖">
    <rect width="390" height="236" fill="var(--sky)" />
    <path className="edge" fill="var(--pink)" d="M0 0h390v14c-48 22-98 22-150 6S96-2 0 26z" />
    <circle cx="195" cy="142" r="48" fill="var(--sun)" />
    <path fill={PAPER} d="M334 128a9 9 0 0 1 9-9 13 13 0 0 1 25-1 10 10 0 0 1 10 10z" />
    <path fill="var(--sea)" d="M0 146c33-9 65-9 98 0s65 9 97 0 65-9 98 0 65 9 97 0v90H0z" />
    <path fill="var(--sea-deep)" d="M0 176c33-9 65-9 98 0s65 9 97 0 65-9 98 0 65 9 97 0v60H0z" />
    <g fill="var(--coral)"><path d="M176 172c6-14 26-16 38-3 5-1 9-5 11-9 3 6 2 12-1 16 3 3 4 8 2 12-4-3-8-5-12-5-13 8-32 5-38-11z" /></g><circle cx="188" cy="171" r="1.8" fill={INK} />
    <g transform="translate(26 102) scale(2.75)"><Bust face={{ ...CAST.mei.face, shirt: 'var(--coral)' }} /></g>
    <g transform="translate(232 102) scale(2.75)"><Bust face={{ ...CAST.kai.face, shirt: 'var(--sun)' }} /></g>
    <path className="edge" fill={PAPER} d="M0 224c65-14 130 10 195 4s130-14 195 0v12H0z" />
    <g fontSize="16" fontWeight="700" fill={INK}>
      <path fill={PAPER} d="M34 36h132a15 15 0 0 1 15 15v14a15 15 0 0 1-15 15h-50l-12 14-3-14H34a15 15 0 0 1-15-15V51a15 15 0 0 1 15-15z" />
      <text x="100" y="64" textAnchor="middle">今天想去哪裡？</text>
      <path fill="var(--sun)" d="M254 52h98a15 15 0 0 1 15 15v12a15 15 0 0 1-15 15h-42l-10 13-4-13h-42a15 15 0 0 1-15-15V67a15 15 0 0 1 15-15z" />
      <text x="303" y="79" textAnchor="middle">去看海吧！</text>
    </g>
  </svg>;
}

/** 圓點花紋。 */
export function Dots() {
  const dots = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const cx = 8 + x * 18 + (y % 2) * 9, cy = 8 + y * 18;
    if ((cx - 75) ** 2 + (cy - 75) ** 2 < 70 ** 2) dots.push(<circle key={`${x}-${y}`} cx={cx} cy={cy} r="4" />);
  }
  return <svg className="dots" viewBox="0 0 150 150" fill="currentColor" aria-hidden="true">{dots}</svg>;
}
/** 頁首色塊下緣的波浪。 */
const Wave = () => <svg className="wave" viewBox="0 0 390 26" preserveAspectRatio="none" fill="currentColor" aria-hidden="true"><path d="M0 14c65-20 130 14 195 8s130-24 195-6v10H0z" /></svg>;

/** 各頁頁首：標題、說明、小插圖與波浪邊。 */
export function PageHeading({ kind, title, text }: { kind: PageKind; title: string; text: string }) {
  return <div className="page-heading"><Dots /><div className="page-heading-text"><h1>{title}</h1><p>{text}</p></div><PageArt kind={kind} /><Wave /></div>;
}

type PageKind = 'create' | 'themes' | 'saved' | 'daily' | 'feed';
function PageArt({ kind }: { kind: PageKind }) {
  return <svg className="page-art" viewBox="0 0 112 96" aria-hidden="true">
    {kind === 'daily' && <><g transform="rotate(-12 40 52)"><rect x="12" y="16" width="50" height="70" rx="8" fill={BRAND} /><circle cx="37" cy="46" r="15" fill={SKY} /><rect x="12" y="68" width="50" height="8" fill={PAPER} /></g><g transform="rotate(8 74 50)"><rect x="50" y="12" width="52" height="74" rx="8" fill={PAPER} /><circle cx="76" cy="42" r="18" fill={SUN} /><path fill={CORAL} d="M63 42c5-10 17-10 22-2 3-1 5-3 6-6 2 5 1 11 0 16-1-3-3-5-6-6-5 8-17 8-22-2z" /><rect x="62" y="70" width="28" height="7" rx="3.5" fill={SOFT} /></g></>}
    {kind === 'feed' && <><rect x="6" y="6" width="72" height="84" rx="10" fill={PAPER} /><circle cx="22" cy="22" r="8" fill={SUN} /><rect x="36" y="18" width="30" height="7" rx="3.5" fill={SOFT} /><rect x="14" y="38" width="56" height="30" rx="5" fill={SKY} /><path fill={BRAND} d="M14 68l18-20 12 12 8-7 18 15z" /><rect x="14" y="76" width="34" height="6" rx="3" fill={SOFT} /><path fill={CORAL} d="M84 34c-4-9-18-7-18 4 0 9 11 15 18 21 7-6 18-12 18-21 0-11-14-13-18-4z" /></>}
    {kind === 'create' && <><path fill={PAPER} d="M14 14h70a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H46L30 84V68H14A12 12 0 0 1 2 56V26a12 12 0 0 1 12-12z" /><rect x="16" y="28" width="46" height="7" rx="3.5" fill={BRAND} /><rect x="16" y="43" width="30" height="7" rx="3.5" fill={SOFT} /><g transform="rotate(42 82 54)"><rect x="75" y="14" width="14" height="52" fill={CORAL} /><rect x="75" y="8" width="14" height="10" rx="3" fill={INK} /><path fill="#F3BD97" d="M75 66h14l-7 15z" /><path fill={INK} d="M79.3 75h5.400L82 81z" /></g></>}
    {kind === 'themes' && <><rect x="12" y="4" width="50" height="88" rx="9" fill={INK} /><rect x="17" y="10" width="40" height="76" rx="4" fill={SKY} /><rect x="21" y="20" width="24" height="11" rx="5.5" fill={PAPER} /><rect x="29" y="37" width="24" height="11" rx="5.5" fill={SUN} /><rect x="21" y="54" width="18" height="11" rx="5.5" fill={PAPER} /><circle cx="78" cy="26" r="15" fill={BRAND} /><circle cx="92" cy="50" r="15" fill={SUN} /><circle cx="76" cy="72" r="15" fill={PAPER} /></>}
    {kind === 'saved' && <><rect x="8" y="30" width="96" height="60" rx="8" fill={BRAND} /><rect x="18" y="8" width="60" height="52" rx="7" fill={PAPER} /><rect x="26" y="19" width="32" height="8" rx="4" fill={SOFT} /><rect x="38" y="33" width="32" height="8" rx="4" fill={CORAL} /><path fill={SUN} d="M82 14h16v36l-8-7-8 7z" /><path fill={INK} d="M8 50h96v32a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" /><rect x="42" y="62" width="28" height="8" rx="4" fill={PAPER} /></>}
  </svg>;
}

/** 模擬手機狀態列右側的訊號、Wi-Fi 與電量。 */
export function StatusIcons() {
  return <svg className="status-icons" viewBox="0 0 46 12" aria-hidden="true" fill="currentColor">
    <rect y="8" width="2.5" height="4" /><rect x="4" y="5" width="2.5" height="7" /><rect x="8" y="2" width="2.5" height="10" />
    <path d="M22 12l-6.5-7.500a10 10 0 0 1 13 0z" /><rect x="32" y="2" width="11" height="9" rx="2" /><rect x="44" y="5" width="2" height="3" />
  </svg>;
}

/** 品牌標誌：兩個微笑的對話框，和 public/ 裡的 App 圖示同一個圖案。 */
export function Logo() {
  return <svg viewBox="92 98 332 332" aria-hidden="true" fill="none" strokeLinecap="round">
    <path fill={BRAND} d="M176 104h112a80 80 0 0 1 80 80v40a80 80 0 0 1-80 80H188l-74 54q-18 12-18-8V184a80 80 0 0 1 80-80z" />
    <g fill={PAPER}><circle cx="191.5" cy="190.5" r="12.5" /><circle cx="256.5" cy="190.5" r="12.5" /></g>
    <path stroke={PAPER} strokeWidth="12.5" d="M202.750 218c11.250 15 31.250 15 42.500 0" />
    <path fill={SUN} stroke={PAPER} strokeWidth="20" paintOrder="stroke" d="M292 236h64a64 64 0 0 1 64 64v116q0 16-14 8l-52-32h-62a64 64 0 0 1-64-64v-28a64 64 0 0 1 64-64z" />
    <g fill={INK}><circle cx="298" cy="308" r="10" /><circle cx="350" cy="308" r="10" /></g>
    <path stroke={INK} strokeWidth="10" d="M307 330c9 12 25 12 34 0" />
  </svg>;
}
