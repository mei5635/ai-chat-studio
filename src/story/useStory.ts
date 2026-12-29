import { useEffect, useRef, useState } from 'react';
import { addBond, beatsOf, bondOf, endingsOf, fill, optionDelta, secretsFor, stories, storyOf, suits, type Beat, type Ending, type Fork, type Option, type Person, type StoryRun } from './engine';
import { loadStories, useStoryLibrary } from './library';
import { addToLog, readLog } from './log';

type Msg = { id: string; sender: string; text: string; time: string; read?: boolean; fork?: Fork; ending?: Ending };
/** 劇情用到的 Project 欄位；其他欄位原封不動帶著走。 */
type StoryProject = { id: string; people: Person[]; messages: Msg[]; kind?: string; bonds?: Record<string, number>; story?: StoryRun; secretsSeen?: string[] };

const NUDGE_AFTER = 4;
const now = () => new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const sameStep = (a: StoryRun | undefined, b: StoryRun) => a?.story === b.story && a.node === b.node && a.at === b.at;
const secretKey = (person: string, story: string) => `${person}:${story}`;

/** 開始一段劇情。沒指定就挑還沒看過全部結局、適合這個對話類型的。 */
export function newRun(people: Person[], kind?: string, storyId?: string, leadId?: string, last?: string): StoryRun {
  const lead = people.find(p => p.id === leadId) ?? people[0];
  const log = readLog();
  const fit = stories.filter(s => suits(s, kind) && s.id !== last);
  const fewest = Math.min(...fit.map(s => log[s.id]?.length ?? 0));
  const story = storyId ?? pick(fit.filter(s => (log[s.id]?.length ?? 0) === fewest)).id;
  const others = people.filter(p => p.id !== lead.id);
  return { story, node: 'start', at: 0, lead: lead.id, second: others.length ? pick(others).id : undefined };
}

export function useStory<P extends StoryProject>({ project, patch, active, busy }: { project: P; patch: (fn: (p: P) => P) => void; active: boolean; busy: boolean }) {
  const library = useStoryLibrary();
  useEffect(() => { if (active) loadStories(); }, [active]);
  const run = project.story;
  const story = run && storyOf(run.story);
  const node = run && story?.nodes[run.node];
  const beats = run ? beatsOf(run) : [];
  const next: Beat | undefined = run && beats[run.at];
  const waiting = !!node && !next && node.options.length > 0;
  const playing = !!run && !waiting;
  const lead = run && project.people.find(p => p.id === run.lead);
  const [sends, setSends] = useState<{ project: string; count: number }>({ project: '', count: 0 });
  const patchRef = useRef(patch);
  patchRef.current = patch;

  // 一次只演一步，做完寫回 project，再由下一次 effect 接著演；中途離開或重新整理都能續演。
  useEffect(() => {
    if (!run || !active || busy) return;
    const apply = (fn: (p: P) => P) => patchRef.current(p => sameStep(p.story, run) ? fn(p) : p);
    const current = storyOf(run.story)?.nodes[run.node];
    if (!current && library !== 'ready') return; // 劇本還在下載，先等
    if (!current || !project.people.some(p => p.id === run.lead)) { apply(p => ({ ...p, story: undefined })); return; }
    const beat = beatsOf(run)[run.at];
    if (!beat && current.options.length) return;
    const wait = !beat ? 900 : beat.who === '=' ? 600 : Math.min(2200, 750 + beat.text.length * 45);
    const timer = window.setTimeout(() => {
      if (beat) {
        const sender = beat.who === '=' ? 'system' : beat.who === 'B' && run.second && project.people.some(p => p.id === run.second) ? run.second : run.lead;
        const message: Msg = { id: crypto.randomUUID(), sender, text: fill(beat.text, project.people, run), time: beat.who === '=' ? '' : now() };
        apply(p => ({ ...p, messages: [...p.messages, message], story: { ...run, at: run.at + 1 } }));
        return;
      }
      const s = storyOf(run.story)!, end = current.ending!;
      const all = endingsOf(s);
      const ending: Ending = { story: s.id, title: end.title, text: fill(end.text, project.people, run), ...(s.level ? {} : { no: all.indexOf(end.title) + 1, total: all.length }) };
      if (!s.level) addToLog(s.id, end.title);
      const message: Msg = { id: crypto.randomUUID(), sender: 'system', text: `${s.level ? '隱藏劇情' : '結局'}「${ending.title}」：${ending.text}`, time: '', ending };
      apply(p => ({
        ...p, messages: [...p.messages, message], story: undefined,
        secretsSeen: s.level ? [...new Set([...(p.secretsSeen ?? []), secretKey(run.lead, s.id)])] : p.secretsSeen,
      }));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [run, active, busy, project.id, project.people, library]);

  const start = (storyId?: string, leadId?: string) => {
    setSends({ project: project.id, count: 0 });
    patch(p => {
      if (p.story) return p;
      const last = [...p.messages].reverse().find(m => m.ending)?.ending?.story;
      const fresh = newRun(p.people, p.kind, storyId, leadId, last);
      const name = p.people.find(x => x.id === fresh.lead)?.name;
      // 群組裡的隱藏劇情是私訊，先說清楚只有你看得到。
      const intro: Msg[] = storyOf(fresh.story)?.level && p.people.length > 1 ? [{ id: crypto.randomUUID(), sender: 'system', text: `${name}私訊你，其他人看不到`, time: '' }] : [];
      return { ...p, messages: [...p.messages, ...intro], story: { ...fresh, second: intro.length ? undefined : fresh.second } };
    });
  };

  const choose = (option: Option) => {
    if (!run || !waiting || !lead || busy || bondOf(project.bonds, run.lead) < option.need) return;
    patch(p => {
      if (!p.story || !sameStep(p.story, run)) return p;
      const { story: id, node: from, lead: a, second } = run;
      return {
        ...p,
        messages: [...p.messages, { id: crypto.randomUUID(), sender: 'me', text: option.text, time: now(), read: true, fork: { story: id, node: from, lead: a, second, bonds: p.bonds } }],
        bonds: addBond(p.bonds, a, optionDelta(option, lead)),
        story: { story: id, node: option.to, at: 0, lead: a, second, reply: option.reply },
      };
    });
  };

  /** 回到某個分岔重選：這句和後面的訊息移除，好感也回到當時。 */
  const rewind = (messageId: string) => patch(p => {
    const index = p.messages.findIndex(m => m.id === messageId);
    const fork = p.messages[index]?.fork;
    if (!fork) return p;
    const { bonds, ...rest } = fork;
    const back: StoryRun = { ...rest, at: 0 };
    return { ...p, messages: p.messages.slice(0, index), bonds, story: { ...back, at: beatsOf(back).length } };
  });

  const stop = () => patch(p => ({ ...p, story: undefined }));

  // 全部下載完才分配，同一位角色的隱藏劇情才不會中途換掉。
  const secrets = (person: string) => library === 'loading' ? [] : secretsFor(project.people, person, project.kind, project.id);
  /** 每位角色已解鎖、但還沒看過的隱藏劇情。 */
  const whispers = (project.people as P['people'][number][]).flatMap(person => secrets(person.id)
    .filter(s => bondOf(project.bonds, person.id) >= s.level! && !project.secretsSeen?.includes(secretKey(person.id, s.id)))
    .slice(0, 1).map(s => ({ person, story: s })));

  return {
    story, lead, playing, waiting, options: waiting ? node!.options : [],
    typing: playing && active && !busy && next && next.who !== '=' ? (next.who === 'B' && run?.second) || run?.lead || '' : '',
    whispers, loading: library === 'loading',
    nudge: !run && sends.project === project.id && sends.count >= NUDGE_AFTER,
    noteSend: () => setSends(s => ({ project: project.id, count: s.project === project.id ? s.count + 1 : 1 })),
    snooze: () => setSends({ project: project.id, count: -NUDGE_AFTER }),
    secrets,
    seen: (person: string, id: string) => !!project.secretsSeen?.includes(secretKey(person, id)),
    start, choose, rewind, stop,
  };
}
