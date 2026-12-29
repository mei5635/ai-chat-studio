import { useEffect, useState } from 'react';
import { ExternalLink, Sparkles, Trash2, X } from 'lucide-react';
import { aiHello } from './chat';
import { AiError, checkKey, MODELS, type Why } from './gemini';
import { aiReady, forgetAi, getAi, setAi, useAi } from './store';

const failText: Record<Why, string> = {
  key: 'Google 不接受這組金鑰。請確認整串都有複製到，再貼一次。',
  quota: '免費額度暫時用完了，額度恢復後就會自動用 AI。',
  region: 'Google 說目前的地區不能使用這項服務。',
  blocked: 'Gemini 沒有回應，請再試一次。',
  offline: '連不到 Google，請檢查網路後再試一次。',
  busy: 'Gemini 現在太忙，請過一下再試。',
};
const clock = (t: number) => new Date(t).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });

export default function AiSheet({ onClose }: { onClose: () => void }) {
  const ai = useAi();
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [hello, setHello] = useState('');
  const [problem, setProblem] = useState('');
  const [detail, setDetail] = useState('');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.isComposing && !draft) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [draft, onClose]);

  const test = async (raw: string) => {
    const key = raw.replace(/\s/g, '');
    if (!key || busy) return;
    if (/[^\x21-\x7e]/.test(key)) { setProblem(failText.key); return; }
    setBusy(true); setHello(''); setProblem(''); setDetail('');
    if (key !== getAi().key) setAi({ rest: {} });
    const keep = () => { if (!setAi({ key, on: true, bad: false })) setProblem('這台裝置存不了設定，關掉網頁後要再貼一次金鑰。'); setDraft(''); };
    try { const text = await aiHello(key); keep(); setHello(text); }
    catch (e) {
      let why: Why = e instanceof AiError ? e.why : 'busy';
      const valid = why === 'quota' || why === 'busy' ? await checkKey(key) : undefined;
      if (valid === false) why = 'key';
      // 金鑰有效就先開啟，Gemini 恢復後聊天會自動用上。
      if (valid) keep();
      if (why === 'key' && key === getAi().key) setAi({ bad: true });
      setProblem(valid && why === 'busy' ? '金鑰沒問題，AI 模式已經開啟。只是 Gemini 現在太忙，沒空的時候會先用內建台詞，之後會自動恢復。' : failText[why]);
      if (e instanceof AiError && e.detail) setDetail(e.detail);
    } finally { setBusy(false); }
  };
  const back = MODELS.every(m => (ai.rest[m] ?? 0) > Date.now()) ? Math.min(...MODELS.map(m => ai.rest[m])) : 0;

  return <div className="modal-backdrop" onClick={() => !draft && onClose()}><div className="modal-card ai-sheet" role="dialog" aria-modal="true" aria-label="AI 模式" onClick={e => e.stopPropagation()}>
    <div className="modal-head"><strong>AI 模式</strong><button onClick={onClose} aria-label="關閉"><X size={19}/></button></div>
    <p>用 Google Gemini 的免費額度，讓角色看懂你說的話再回覆。關閉或額度用完時，會用內建台詞。</p>
    {ai.key && !ai.bad && <div className="toggle-row"><div><strong>{ai.on ? 'AI 模式開啟中' : 'AI 模式已關閉'}</strong><small>{ai.on ? '所有單人和群組聊天都會使用' : '現在使用內建台詞'}</small></div><button className={`switch ${ai.on ? 'on' : ''}`} role="switch" aria-checked={ai.on} aria-label="AI 模式" onClick={() => setAi({ on: !ai.on })}><i/></button></div>}
    {aiReady(ai) && back > 0 && <div className="ai-note warn">免費額度暫時用完，大約 {clock(back)} 可以再試。</div>}
    {hello && <div className="ai-note good" role="status"><b>連上了！小美說：</b>{hello}</div>}
    {problem && <div className="ai-note warn" role="alert">{problem}{detail && <small>錯誤代碼：{detail}</small>}</div>}
    {!problem && ai.bad && <div className="ai-note warn">之前的金鑰不能用了，請貼上新的。</div>}
    {(!ai.key || ai.bad) && <ol className="ai-steps">
      <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">打開 Google 的金鑰頁面<ExternalLink size={15}/></a>，用 Google 帳號登入並同意條款。</li>
      <li>按「Create API key」（建立 API 金鑰），再複製那一長串文字。已經有一組的話，直接複製就好。</li>
      <li>回到這裡貼上。不用綁信用卡，也不要開啟付費設定。</li>
    </ol>}
    {ai.key && !ai.bad
      ? <div className="ai-actions"><button onClick={() => void test(ai.key)} disabled={busy}><Sparkles size={16}/>{busy ? '測試中…' : '測試連線'}</button><button onClick={() => { forgetAi(); setHello(''); setProblem(''); }} disabled={busy}><Trash2 size={16}/>刪除金鑰</button></div>
      : <form onSubmit={e => { e.preventDefault(); void test(draft); }}><label className="field-label" htmlFor="ai-key">Gemini 金鑰</label><input id="ai-key" className="cast-input" type="password" autoComplete="off" autoCapitalize="off" spellCheck={false} value={draft} onChange={e => { setDraft(e.target.value); setProblem(''); }} placeholder="在這裡貼上"/><button className="primary-btn full-btn" disabled={busy || !draft.trim()}><Sparkles size={17}/>{busy ? '連線中，最多約半分鐘…' : '測試並開啟'}</button></form>}
    <ul className="ai-privacy">
      <li>金鑰只存在這台裝置，別把它傳給別人。</li>
      <li>開啟後，聊天室名稱、角色設定和最近 40 則訊息會傳給 Google，照片只傳說明文字。</li>
      <li>免費版內容會被用來改進 Google 產品，也可能有真人看到，請不要輸入個資。</li>
      <li>Google 規定滿 18 歲才能使用。</li>
    </ul>
  </div></div>;
}
