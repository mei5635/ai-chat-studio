import { useState } from 'react';
import { Eye, Trash2, Undo2 } from 'lucide-react';
import { summaryOf, unrecall, type RichMsg } from './types';

/** 「某某已收回訊息」。創作者可以偷看原文、還原或刪除。 */
export default function RecalledLine({ message, name, onRestore, onRemove }: { message: RichMsg; name: string; onRestore: () => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(false);
  return <div className="rich-recalled">
    <button className="rich-recalled-line" onClick={() => { setOpen(!open); setPeek(false); }} aria-expanded={open}>{name}已收回訊息</button>
    {open && <div className="twist-actions">
      {peek ? <p>{summaryOf({ text: message.text, extra: unrecall(message) }) || '（沒有文字）'}</p> : <button onClick={() => setPeek(true)}><Eye size={14}/>偷看</button>}
      <button onClick={onRestore}><Undo2 size={14}/>還原</button>
      <button onClick={onRemove}><Trash2 size={14}/>刪除</button>
    </div>}
  </div>;
}
