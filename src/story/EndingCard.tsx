import { Flag, MessageCircleHeart, RotateCcw, Trash2 } from 'lucide-react';
import type { Ending } from './engine';

/** 聊天中的結局卡。twist-actions 這一列匯出圖片時會自動拿掉。 */
export default function EndingCard({ ending, disabled, onRetry, onRemove }: { ending: Ending; disabled?: boolean; onRetry?: () => void; onRemove?: () => void }) {
  return <div className={`ending-card ${ending.total ? '' : 'secret'}`}>
    <div className="ending-body">
      <small>{ending.total ? <><Flag size={13}/>結局 {ending.no}，共 {ending.total} 種</> : <><MessageCircleHeart size={13}/>隱藏劇情</>}</small>
      <strong>{ending.title}</strong>
      <span>{ending.text}</span>
    </div>
    {(onRetry || onRemove) && <div className="twist-actions">
      {onRetry && <button disabled={disabled} onClick={onRetry}><RotateCcw size={14}/>換一條路</button>}
      {onRemove && <button onClick={onRemove}><Trash2 size={14}/>刪除</button>}
    </div>}
  </div>;
}
