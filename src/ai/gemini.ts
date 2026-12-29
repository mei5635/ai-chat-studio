// 直接從瀏覽器呼叫 Gemini API。金鑰放在標頭，不放網址，避免留在紀錄裡。
import { getAi, setAi } from './store';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
/** 都有免費層，把快的和比較不容易塞車的排前面。額度分開計算，前面的用完或太忙就換下一個。 */
export const MODELS = ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
/** 這兩個模型不接受 MINIMAL。 */
const level = (model: string) => /4-hydrogen|3\.8-flash/.test(model) ? 'LOW' : 'MINIMAL';
/** 塞車時 Google 可能過二十幾秒才回錯誤，所以等 PATIENCE 還沒回就同時問下一個，誰先回用誰的。 */
const PATIENCE = 4000, TOTAL = 35_000;

export type Why = 'key' | 'quota' | 'region' | 'blocked' | 'offline' | 'busy';
/** detail 是各模型的實際錯誤，給設定視窗顯示，方便回報；不含金鑰。 */
export class AiError extends Error { constructor(public why: Why, public detail = '') { super(why); } }
export const whyText: Record<Why, string> = {
  key: '這組金鑰不能用，請到 AI 模式重新設定',
  quota: '免費額度暫時用完，先用內建台詞',
  region: 'Google 說目前的地區不能用，先用內建台詞',
  blocked: 'AI 沒辦法回這句，先用內建台詞',
  offline: '連不到 Gemini，先用內建台詞',
  busy: 'Gemini 太忙了，先用內建台詞',
};

type ApiError = { status?: string; message?: string; details?: { reason?: string; retryDelay?: string; violations?: { quotaId?: string }[] }[] };

/** 每日額度在太平洋時間午夜重設。 */
export function nextPacificMidnight(now = Date.now()): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(now);
  const n = (t: string) => Number(parts.find(p => p.type === t)?.value);
  return now + (86_400 - n('hour') * 3600 - n('minute') * 60 - n('second')) * 1000;
}
const restModel = (model: string, until: number) => setAi({ rest: { ...getAi().rest, [model]: until } });

/** 錯誤分類。額度用完會記住這個模型什麼時候可以再試。 */
function judge(status: number, error: ApiError, model: string): Why {
  const details = error.details ?? [];
  if (details.some(d => /^API_KEY_/.test(d.reason ?? '')) || status === 401 || status === 403) return 'key';
  if (/location is not supported/i.test(error.message ?? '')) return 'region';
  if (status === 429) {
    const daily = details.some(d => d.violations?.some(v => /PerDay/i.test(v.quotaId ?? '')));
    const wait = parseFloat(details.find(d => d.retryDelay)?.retryDelay ?? '') || 60;
    restModel(model, daily ? nextPacificMidnight() : Date.now() + wait * 1000);
    return 'quota';
  }
  if (status === 404) restModel(model, Date.now() + 86_400_000);
  return 'busy';
}

export type Ask = { system: string; prompt: string; schema: object };
type Outcome = { data: unknown } | { why: Why; note: string; fatal?: boolean };

async function tryModel(model: string, ask: Ask, key: string, signal: AbortSignal, plain = false): Promise<Outcome> {
  const short = model.replace('gemini-', '');
  const config = plain ? {} : { responseJsonSchema: ask.schema, thinkingConfig: { thinkingLevel: level(model) } };
  try {
    const res = await fetch(`${BASE}/${model}:generateContent`, {
      method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: ask.system }] },
        contents: [{ role: 'user', parts: [{ text: ask.prompt }] }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 4096, ...config },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const why = judge(res.status, data.error ?? {}, model);
      // 模型不認得某個選項時，拿掉選項再試一次。
      if (res.status === 400 && why === 'busy' && !plain) return tryModel(model, ask, key, signal, true);
      const badKey = why === 'key' && res.status !== 403;
      return { why, note: `${short} ${res.status}`, fatal: badKey || why === 'region' };
    }
    const candidate = data.candidates?.[0];
    if (data.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST|SPII/.test(candidate?.finishReason ?? '')) return { why: 'blocked', note: `${short} 不回應`, fatal: true };
    const text = (candidate?.content?.parts ?? []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('');
    try { return { data: JSON.parse(text) }; } catch { return { why: 'busy', note: `${short} 格式不對` }; }
  } catch { return { why: 'offline', note: `${short} 連線中斷` }; }
}

/** 最近太忙的模型排到後面，成功的排到前面；只記在這次開啟期間。 */
let order = [...MODELS];
const demote = (m: string) => { order = [...order.filter(x => x !== m), m]; };
const promote = (m: string) => { order = [m, ...order.filter(x => x !== m)]; };

/** 回傳解析好的 JSON。全部失敗時丟出 AiError。 */
export function askGemini(ask: Ask, key = getAi().key): Promise<unknown> {
  if (navigator.onLine === false) return Promise.reject(new AiError('offline'));
  const queue = order.filter(m => (getAi().rest[m] ?? 0) <= Date.now());
  if (!queue.length) return Promise.reject(new AiError('quota'));
  return new Promise((resolve, reject) => {
    const stop = new AbortController(), failed: Exclude<Outcome, { data: unknown }>[] = [], waiting = new Set<string>();
    let done = false, next: number | undefined;
    const finish = (act: () => void) => { if (done) return; done = true; clearTimeout(next); clearTimeout(limit); stop.abort(); act(); };
    const giveUp = () => finish(() => {
      waiting.forEach(demote);
      const whys = new Set(failed.map(f => f.why));
      // 有任何一個只是太忙，就值得再試；原因全部相同時才照那個原因說明。
      const why: Why = !waiting.size && whys.size === 1 ? failed[0].why : 'busy';
      reject(new AiError(why, [...failed.map(f => f.note), ...[...waiting].map(m => `${m.replace('gemini-', '')} 逾時`)].join('、')));
    });
    const limit = setTimeout(giveUp, TOTAL);
    const start = () => {
      clearTimeout(next);
      const model = queue.shift();
      if (done || !model) { if (!waiting.size) giveUp(); return; }
      waiting.add(model);
      next = window.setTimeout(start, PATIENCE);
      void tryModel(model, ask, key, stop.signal).then(out => {
        if (done) return;
        waiting.delete(model);
        if ('data' in out) { finish(() => { promote(model); resolve(out.data); }); return; }
        failed.push(out);
        if (out.why === 'busy') demote(model);
        if (out.fatal) finish(() => reject(new AiError(out.why, out.note)));
        else start();
      });
    };
    start();
  });
}

/** 只確認金鑰有沒有效，不用額度。true 有效、false 被拒絕、undefined 不確定。 */
export async function checkKey(key: string): Promise<boolean | undefined> {
  try {
    const res = await fetch(`${BASE}?pageSize=1`, { headers: { 'x-goog-api-key': key } });
    return res.ok ? true : [400, 401, 403].includes(res.status) ? false : undefined;
  } catch { return undefined; }
}
