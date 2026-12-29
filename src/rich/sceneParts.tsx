// 插圖共用的色票與基本形狀。
export const INK = '#22354A', BRAND = '#007A85', SOFT = '#BDEBE8', SUN = '#FFDB4D', SKY = '#A8E1EF', CORAL = '#FF7D78', PINK = '#FFC7D6', LILAC = '#DCCDF6', PAPER = '#FFFFFF', SAND = '#F6E3B8', LEAF = '#5DB08A', WOOD = '#B9794E', NIGHT = '#2B3A5E';

export const Rect = (p: { x: number; y: number; w: number; h: number; c: string; r?: number }) => <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r ?? 0} fill={p.c} />;
export const Dot = (p: { x: number; y: number; r: number; c: string }) => <circle cx={p.x} cy={p.y} r={p.r} fill={p.c} />;
export const Oval = (p: { x: number; y: number; w: number; h: number; c: string }) => <ellipse cx={p.x} cy={p.y} rx={p.w} ry={p.h} fill={p.c} />;
export const Back = ({ c }: { c: string }) => <rect width="280" height="200" fill={c} />;
/** 畫面下方的桌面或地板。 */
export const Floor = ({ c, y = 156 }: { c: string; y?: number }) => <rect y={y} width="280" height={200 - y} fill={c} />;
export const Line = ({ d, c, w = 4 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
export const Stars = () => <g fill={SUN}>{[[30, 26], [72, 54], [118, 22], [168, 40], [252, 30], [218, 70], [44, 86]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" />)}</g>;
export const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <path transform={`translate(${x} ${y}) scale(${s})`} fill={PAPER} d="M0 30a14 14 0 0 1 14-14 21 21 0 0 1 40-3 17 17 0 0 1 22 17z" />;
/** 簡單的笑臉，中心在 (x, y)。 */
export const Smile = ({ x, y, gap = 12, c = INK }: { x: number; y: number; gap?: number; c?: string }) => <g><circle cx={x - gap} cy={y} r="3.5" fill={c} /><circle cx={x + gap} cy={y} r="3.5" fill={c} /><path d={`M${x - 5} ${y + 7}q5 5 10 0`} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" /></g>;
/** 白色盤子。 */
export const Plate = ({ c = PAPER, y = 108 }: { c?: string; y?: number }) => <g><circle cx="140" cy={y} r="80" fill={c} /><circle cx="140" cy={y} r="62" fill={INK} opacity=".07" /></g>;
/** 碗，soup 是湯或內容物的顏色。 */
export const Bowl = ({ c, soup }: { c: string; soup: string }) => <g><path fill={c} d="M50 98h180c0 48-28 76-58 80h-64c-30-4-58-32-58-80z" /><ellipse cx="140" cy="98" rx="90" ry="28" fill={PAPER} /><ellipse cx="140" cy="98" rx="79" ry="21" fill={soup} /></g>;
export const Steam = ({ x = 140, y = 66, c = PAPER }: { x?: number; y?: number; c?: string }) => <path d={`M${x - 28} ${y}c-9-13 9-20 0-34M${x} ${y - 6}c-9-13 9-20 0-34M${x + 28} ${y}c-9-13 9-20 0-34`} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" />;
export const Tree = ({ x, y, s = 1, c = LEAF }: { x: number; y: number; s?: number; c?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-5" y="-30" width="10" height="30" fill={WOOD} /><g fill={c}><circle cy="-52" r="24" /><circle cx="-17" cy="-38" r="16" /><circle cx="17" cy="-38" r="16" /></g></g>;
export const Pine = ({ x, y, s = 1, c = BRAND }: { x: number; y: number; s?: number; c?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-4" y="-14" width="8" height="14" fill={WOOD} /><path fill={c} d="M0-84l24 38H12l18 34h-60l18-34h-12z" /></g>;
export const Hills = ({ c, y = 140 }: { c: string; y?: number }) => <path fill={c} d={`M0 ${y + 12}c60-26 100-16 150 0s90 6 130-10V200H0z`} />;
export const Waves = ({ c, y = 130 }: { c: string; y?: number }) => <path fill={c} d={`M0 ${y}q17-12 35 0t35 0 35 0 35 0 35 0 35 0 35 0 35 0V200H0z`} />;
export const Person = ({ x, y, shirt = CORAL, s = 1, hair = INK }: { x: number; y: number; shirt?: string; s?: number; hair?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path fill={shirt} d="M-20 0c0-26 6-34 20-34S20-26 20 0z" /><circle cy="-48" r="15" fill="#FFD9BF" /><path fill={hair} d="M-16-48c0-26 32-26 32 0-12 0-20-4-22-8-2 5-5 8-10 8z" /></g>;
/** 動物的臉：兩隻眼睛加鼻子。 */
export const Eyes = ({ x = 140, y, gap = 18, r = 5, c = INK }: { x?: number; y: number; gap?: number; r?: number; c?: string }) => <g fill={c}><circle cx={x - gap} cy={y} r={r} /><circle cx={x + gap} cy={y} r={r} /></g>;
