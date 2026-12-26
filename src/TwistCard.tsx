import { useState } from 'react';
import { RefreshCw, Trash2, Zap } from 'lucide-react';

/** 聊天中的劇情轉折。點一下可以換一個或刪除。 */
export default function TwistCard({ text, disabled, onReroll, onRemove }: { text: string; disabled: boolean; onReroll: () => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  return <div className="twist-card">
    <button className="twist-body" onClick={() => setOpen(!open)} aria-expanded={open} title="劇情轉折操作"><small><Zap size={13}/>劇情轉折</small><span>{text}</span></button>
    {open && <div className="twist-actions">
      <button disabled={disabled} onClick={() => { setOpen(false); onReroll(); }}><RefreshCw size={13}/>換一個</button>
      <button onClick={onRemove}><Trash2 size={13}/>刪除</button>
    </div>}
  </div>;
}
