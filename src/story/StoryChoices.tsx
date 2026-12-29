import { useState } from 'react';
import { GitFork, Lock } from 'lucide-react';
import type { Option } from './engine';

/** 輸入列上方的回覆選項。 */
export default function StoryChoices({ options, bond, name, disabled, onChoose }: { options: Option[]; bond: number; name: string; disabled: boolean; onChoose: (o: Option) => void }) {
  return <div className="story-choices">
    <div className="story-choices-title"><GitFork size={14}/>選一句回覆，故事會往不同方向走</div>
    {options.map(o => bond < o.need
      ? <div key={o.text} className="story-choice locked"><Lock size={16}/><span>和{name}的好感度到 {o.need} 才能選</span></div>
      : <button key={o.text} className="story-choice" disabled={disabled} onClick={() => onChoose(o)}><em data-tone={o.tone}>{o.tone}</em><span>{o.text}</span></button>)}
  </div>;
}

const hints = ['好像有事想跟你說', '打了很久，又刪掉了', '好像遇到了什麼事', '想問你一件事', '今天有點不一樣', '有一個故事想讓你聽'];

/** 聊了一陣子之後，問要不要進入劇情。 */
export function StoryNudge({ name, onStart, onLater }: { name: string; onStart: () => void; onLater: () => void }) {
  const [hint] = useState(() => hints[Math.floor(Math.random() * hints.length)]);
  return <div className="story-choices story-nudge"><span>{name}{hint}</span><button onClick={onStart}>聽聽看</button><button onClick={onLater}>先不要</button></div>;
}
