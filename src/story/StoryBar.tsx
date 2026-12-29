import { useEffect, useRef, useState } from 'react';
import { GitFork, Heart, MessageCircleHeart } from 'lucide-react';
import { Avatar } from '../art';
import { bondName, bondOf } from './engine';

type Person = { id: string; name: string; emoji: string; bio: string; color: string };

/** 標題列下方：每位角色的好感度，以及劇情入口。 */
export default function StoryBar({ projectId, people, bonds, whisper, onOpen }: { projectId: string; people: Person[]; bonds?: Record<string, number>; whisper?: Person; onOpen: (person?: string) => void }) {
  const before = useRef({ projectId, bonds });
  const [change, setChange] = useState<{ id: string; delta: number; key: number } | null>(null);
  useEffect(() => {
    const last = before.current;
    before.current = { projectId, bonds };
    if (last.projectId !== projectId) { setChange(null); return; }
    const moved = people.find(p => bondOf(last.bonds, p.id) !== bondOf(bonds, p.id));
    if (moved) setChange({ id: moved.id, delta: bondOf(bonds, moved.id) - bondOf(last.bonds, moved.id), key: Date.now() });
  }, [projectId, bonds, people]);
  useEffect(() => {
    if (!change) return;
    const timer = setTimeout(() => setChange(null), 2400);
    return () => clearTimeout(timer);
  }, [change]);

  return <div className="story-bar">
    <div className="bond-chips">{people.map(p => {
      const n = bondOf(bonds, p.id);
      return <button key={p.id} className="bond-chip" onClick={() => onOpen(p.id)} aria-label={`${p.name}的好感度 ${n}，${bondName(n)}`}>
        <span className="bond-face"><Avatar person={p}/></span>
        <Heart size={14} fill="currentColor"/><b>{n}</b>
        {people.length === 1 && <small>{bondName(n)}</small>}
        {change?.id === p.id && <i key={change.key} className={change.delta < 0 ? 'down' : ''}>{change.delta > 0 ? `+${change.delta}` : change.delta}</i>}
      </button>;
    })}</div>
    {whisper
      ? <button className="story-open whisper" onClick={() => onOpen(whisper.id)}><MessageCircleHeart size={16}/>{whisper.name}有悄悄話</button>
      : <button className="story-open" onClick={() => onOpen()}><GitFork size={16}/>劇情</button>}
  </div>;
}
