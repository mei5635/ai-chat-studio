import { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

/** 選要回到哪個分岔。後面的訊息會移除，可以先另存一份。 */
export default function RewindSheet({ forks, removed, suggestCopy, onPick, onClose }: { forks: { id: string; text: string }[]; removed: (id: string) => number; suggestCopy: boolean; onPick: (id: string, keep: boolean) => void; onClose: () => void }) {
  const [keep, setKeep] = useState(suggestCopy);
  return <div className="modal-backdrop" onClick={onClose}><div className="modal-card story-sheet" role="dialog" aria-label="換一條路" onClick={e => e.stopPropagation()}>
    <div className="modal-head"><strong>換一條路</strong><button onClick={onClose} aria-label="關閉"><X size={19}/></button></div>
    <p className="rewind-note">回到你說這句話之前，重新選一次。這句和後面的訊息會移除，好感度也會回到當時。</p>
    <div className="toggle-row rewind-keep"><div><strong>先另存現在的版本</strong><small>存成另一個作品，兩種走向都留著</small></div><button className={`switch ${keep ? 'on' : ''}`} role="switch" aria-checked={keep} aria-label="先另存現在的版本" onClick={() => setKeep(!keep)}><i/></button></div>
    <div className="story-list">{forks.map(f => <button key={f.id} onClick={() => onPick(f.id, keep)}><span className="story-icon"><RotateCcw size={18}/></span><span><strong>{f.text}</strong><small>會移除 {removed(f.id)} 則訊息</small></span></button>)}</div>
  </div></div>;
}
