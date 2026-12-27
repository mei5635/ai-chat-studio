// 把三批素材合併成引擎使用的版本。要加台詞，改 material.ts、materialExtra.ts 或 materialMore.ts 都可以。
import * as a from './material';
import * as b from './materialExtra';
import * as c from './materialMore';

export { type Intent, intents } from './material';

const block = (...xs: (string | undefined)[]) => xs.map(x => (x ?? '').trim()).filter(Boolean).join('\n');
const mergeLists = <T extends Record<string, string[]>>(x: T, ...more: Record<string, string[]>[]) =>
  Object.fromEntries(Object.entries(x).map(([k, v]) => [k, [...v, ...more.flatMap(m => m[k] ?? [])]])) as T;
const mergeBlocks = (x: Record<string, string>, ...more: Record<string, string>[]): Record<string, string> =>
  Object.fromEntries(Object.entries(x).map(([k, v]) => [k, block(v, ...more.map(m => m[k]))]));

export const openers = block(a.openers, b.openers2, c.openers3);
export const formalOpeners = block(a.formalOpeners, b.formalOpeners2, c.formalOpeners3);
export const formal = block(a.formal, b.formal2, c.formal3);
export const general = block(a.general, b.general2, c.general3);
export const closers = block(a.closers, b.closers2, c.closers3);
export const styleLines = mergeBlocks(a.styleLines, b.styleLines2, c.styleLines3);
export const kindLines = mergeBlocks(a.kindLines, b.kindLines2, c.kindLines3);
export const traits = a.traits.map(t => {
  const more = [b.traits2[t.id], c.traits3[t.id]].filter(Boolean);
  return { ...t, says: [...t.says, ...more.flatMap(m => m.says)], lines: block(t.lines, ...more.map(m => m.lines)) };
});
export const reactions = mergeLists(a.reactions, b.reactions2, c.reactions3);
export const formalReactions = mergeLists(a.formalReactions as Record<string, string[]>, b.formalReactions2, c.formalReactions3) as typeof a.formalReactions;
export const formalFollow = [...a.formalFollow, ...b.formalFollow2, ...c.formalFollow3];
export const echoes = [...a.echoes, ...b.echoes2, ...c.echoes3];
export const callbacks = [...a.callbacks, ...b.callbacks2, ...c.callbacks3];
export const twistReactions = [...a.twistReactions, ...b.twistReactions2, ...c.twistReactions3];
export const follows = [...a.follows, ...b.follows2, ...c.follows3];
export const styleSays = mergeLists(a.styleSays, b.styleSays2, c.styleSays3);
