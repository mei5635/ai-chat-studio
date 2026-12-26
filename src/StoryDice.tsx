import { useState } from 'react';
import { Dices, Lock, LockOpen, Undo2 } from 'lucide-react';
import { describeStory, rollStory, type DiceKey, type StoryRoll } from './storyIdeas';

const labels: [DiceKey, string][] = [['place', '地點'], ['relation', '人物'], ['event', '事件']];

export type StoryPick = { prompt: string; kind: string; people: number };

/** 三顆情境骰子：地點、人物、事件。可以鎖住喜歡的，只重擲其他的。 */
export default function StoryDice({ current, onPick }: { current: StoryPick; onPick: (pick: StoryPick) => void }) {
  const [roll, setRoll] = useState<StoryRoll>();
  const [locked, setLocked] = useState<DiceKey[]>([]);
  const [original, setOriginal] = useState<StoryPick>();
  const story = roll && describeStory(roll);

  const throwDice = () => {
    // 文字若是使用者自己寫的，先記下來，之後可以還原。
    if (current.prompt !== story?.prompt) setOriginal(current);
    const next = rollStory(roll, locked);
    setRoll(next);
    onPick(describeStory(next));
  };
  const restore = () => {
    if (!original) return;
    onPick(original);
    setOriginal(undefined);
    setRoll(undefined);
    setLocked([]);
  };
  const toggle = (key: DiceKey) => setLocked(l => l.includes(key) ? l.filter(k => k !== key) : [...l, key]);

  return <div className="story-dice">
    <div className="story-dice-actions">
      <button type="button" className="dice-btn" onClick={throwDice} disabled={locked.length === labels.length}><Dices size={17}/>{roll ? '再擲一次' : '擲情境骰子'}</button>
      {original && <button type="button" className="text-btn" onClick={restore}><Undo2 size={14}/>還原原本的情境</button>}
    </div>
    {story && <div className="dice-faces" aria-live="polite">{labels.map(([key, label]) => {
      const on = locked.includes(key);
      return <button type="button" key={key} className={`dice-face ${on ? 'locked' : ''}`} aria-pressed={on} title={on ? '解除鎖定' : '鎖住這顆骰子'} onClick={() => toggle(key)}>
        <small>{label}{on ? <Lock size={12}/> : <LockOpen size={12}/>}</small><span>{story[key]}</span>
      </button>;
    })}</div>}
  </div>;
}
