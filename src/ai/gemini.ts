// 直接從瀏覽器呼叫 Gemini API。金鑰放在標頭，不放網址，避免留在紀錄裡。
import { getAi, setAi } from './store';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
/** 都有免費層，由好到快排列。每個模型的額度分開計算，前面的用完就換下一個。 */
export const MODELS = ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const ONE_TRY = 14_000, ALL_TRIES = 22_000;

export type Why = 'key' | 'quota' | 'region' | 'blocked' | 'offline' | 'busy';
export class AiError extends Error { constructor(public why: Why) { super(why); } }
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

/** 看錯誤決定：整個停下（丟出 AiError），或回傳原因、換下一個模型。 */
function judge(status: number, error: ApiError, model: string): Why {
  const details = error.details ?? [];
  if (details.some(d => /^API_KEY_/.test(d.reason ?? '')) || status === 401 || status === 403) throw new AiError('key');
  if (/location is not supported/i.test(error.message ?? '')) throw new AiError('region');
  if (status === 429) {
    const daily = details.some(d => d.violations?.some(v => /PerDay/i.test(v.quotaId ?? '')));
    const wait = parseFloat(details.find(d => d.retryDelay)?.retryDelay ?? '') || 60;
    restModel(model, daily ? nextPacificMidnight() : Date.now() + wait * 1000);
    return 'quota';
  }
  if (status === 404) restModel(model, Date.now() + 86_400_000);
  return 'busy';
}

async function post(url: string, key: string, body: unknown, signal: AbortSignal) {
  return fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal, referrerPolicy: 'strict-origin-when-cross-origin' });
}

export type Ask = { system: string; prompt: string; schema: object };
/** 依序試各模型，回傳解析好的 JSON。全部失敗時丟出 AiError。 */
export async function askGemini(ask: Ask, key = getAi().key): Promise<unknown> {
  if (navigator.onLine === false) throw new AiError('offline');
  const body = {
    systemInstruction: { parts: [{ text: ask.system }] },
    contents: [{ role: 'user', parts: [{ text: ask.prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseJsonSchema: ask.schema, maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: 'LOW' } },
  };
  const deadline = Date.now() + ALL_TRIES;
  let why: Why = 'quota';
  for (const model of MODELS) {
    if ((getAi().rest[model] ?? 0) > Date.now()) continue;
    const left = deadline - Date.now();
    if (left < 2000) break;
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), Math.min(ONE_TRY, left));
    try {
      const res = await post(`${BASE}/${model}:generateContent`, key, body, stop.signal);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { why = judge(res.status, data.error ?? {}, model); continue; }
      const candidate = data.candidates?.[0];
      if (data.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST|SPII/.test(candidate?.finishReason ?? '')) throw new AiError('blocked');
      const text = (candidate?.content?.parts ?? []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('');
      try { return JSON.parse(text); } catch { why = 'busy'; }
    } catch (e) {
      if (e instanceof AiError) throw e;
      why = stop.signal.aborted ? 'busy' : 'offline';
      if (why === 'offline') break;
    } finally { clearTimeout(timer); }
  }
  throw new AiError(why);
}
