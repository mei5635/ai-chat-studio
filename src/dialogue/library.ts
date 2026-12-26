// 把兩批素材合併成引擎使用的版本。要加台詞，改 material.ts 或 materialExtra.ts 都可以。
import * as a from './material';
import * as b from './materialExtra';

export { type Intent, intents } from './material';

const block = (x: string, y = '') => `${x.trim()}\n${y.trim()}`.trim();
const mergeLists = <T extends Record<string, string[]>>(x: T, y: Record<string, string[]>) =>
  Object.fromEntries(Object.entries(x).map(([k, v]) => [k, [...v, ...(y[k] ?? [])]])) as T;
const mergeBlocks = (x: Record<string, string>, y: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(x).map(([k, v]) => [k, block(v, y[k])]));

export const openers = block(a.openers, b.openers2);
export const formalOpeners = block(a.formalOpeners, b.formalOpeners2);
export const formal = block(a.formal, b.formal2);
export const general = block(a.general, b.general2);
export const closers = block(a.closers, b.closers2);
export const styleLines = mergeBlocks(a.styleLines, b.styleLines2);
export const kindLines = mergeBlocks(a.kindLines, b.kindLines2);
export const traits = a.traits.map(t => ({ ...t, says: [...t.says, ...(b.traits2[t.id]?.says ?? [])], lines: block(t.lines, b.traits2[t.id]?.lines) }));
export const reactions = mergeLists(a.reactions, b.reactions2);
export const formalReactions = mergeLists(a.formalReactions as Record<string, string[]>, b.formalReactions2) as typeof a.formalReactions;
export const formalFollow = [...a.formalFollow, ...b.formalFollow2];
export const echoes = [...a.echoes, ...b.echoes2];
export const callbacks = [...a.callbacks, ...b.callbacks2];
export const twistReactions = [...a.twistReactions, ...b.twistReactions2];
export const follows = [...a.follows, ...b.follows2];
export const styleSays = mergeLists(a.styleSays, b.styleSays2);
