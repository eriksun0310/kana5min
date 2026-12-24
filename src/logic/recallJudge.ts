// 默寫自我檢查的自動比對：使用者在空白的框裡憑記憶寫字（沒有淡色的字可以描），
// 所以大小與位置都不準。先把使用者寫的所有筆畫整體縮放、平移到標準字的範圍（等比例、對齊中心），
// 再用描寫判定（evaluateTrace）逐筆比對。純函式，座標一律是 KanjiVG viewBox（109）。
import { allKana } from '../data';
import { strokesOf } from '../data/strokes';
import { MIN_STROKE_LENGTH, polylineLength, samplePath, type Point, type Stroke } from './trace';
import { evaluateTrace, type TraceEvaluation } from './traceShape';

interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function boxOf(points: readonly Point[]): Box | null {
  if (points.length === 0) return null;
  let b: Box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const p of points) {
    b = {
      minX: Math.min(b.minX, p.x),
      minY: Math.min(b.minY, p.y),
      maxX: Math.max(b.maxX, p.x),
      maxY: Math.max(b.maxY, p.y),
    };
  }
  return b;
}

/** 默寫比對每一筆平均距離上限（viewBox 單位，描寫是 18）：對齊之後還差這麼多，就是形狀不一樣 */
export const RECALL_MAX_MEAN = 9;

/** 使用者的字最大邊至少要有標準字的這個比例，太小（只點幾下、畫一小撇）直接當作寫錯。 */
export const MIN_SIZE_RATIO = 0.35;

/** 默寫的比對條件：已經對齊大小與位置，所以比描寫嚴格，每一筆要更貼近標準寫法，不能多畫也不能漏 */
const RECALL_OPTIONS = { maxMean: RECALL_MAX_MEAN, maxExtra: 0, allowMiss: 0 };

/**
 * 靠接筆才對得上時的防線：同樣的筆跡不用接筆就更像另一個字（例如寫了 ろ，接筆版的 ら 也對得上），就不算。
 */
function looksLikeAnother(valid: Stroke[], referencePaths: readonly string[], cost: number): boolean {
  const self = referencePaths.join('|');
  return allKana.some(({ char }) => {
    const refs = strokesOf(char)?.strokes;
    // 不接筆、不多不漏，只有筆數相同的字對得上
    if (!refs || refs.length !== valid.length || refs.join('|') === self) return false;
    const normalized = normalizeToReference(valid, refs);
    if (!normalized) return false;
    const r = evaluateTrace(normalized, refs, RECALL_OPTIONS);
    return r.passed && r.cost < cost;
  });
}

const validStrokes = (user: readonly Stroke[]) =>
  user.filter((s) => s.length >= 2 && polylineLength(s) >= MIN_STROKE_LENGTH);

/**
 * 把使用者的筆畫等比例縮放、平移到標準字的外框內（中心對齊），回傳新的筆畫；寫太小或沒有有效筆畫回傳 null。
 */
export function normalizeToReference(user: readonly Stroke[], referencePaths: readonly string[]): Stroke[] | null {
  const valid = validStrokes(user);
  const ub = boxOf(valid.flat());
  const rb = boxOf(referencePaths.flatMap((d) => samplePath(d)));
  if (!ub || !rb) return null;
  const uSize = Math.max(ub.maxX - ub.minX, ub.maxY - ub.minY);
  const rSize = Math.max(rb.maxX - rb.minX, rb.maxY - rb.minY);
  if (uSize < rSize * MIN_SIZE_RATIO || uSize <= 0) return null;
  const k = rSize / uSize;
  const ucx = (ub.minX + ub.maxX) / 2;
  const ucy = (ub.minY + ub.maxY) / 2;
  const rcx = (rb.minX + rb.maxX) / 2;
  const rcy = (rb.minY + rb.maxY) / 2;
  return valid.map((s) => s.map((p) => ({ x: rcx + (p.x - ucx) * k, y: rcy + (p.y - ucy) * k })));
}

export type RecallVerdict = 'none' | 'right' | 'wrong';

export interface RecallJudgement {
  verdict: RecallVerdict;
  /** 漏掉的標準筆畫索引（寫錯時用來亮起來給使用者看） */
  missing: number[];
  evaluation?: TraceEvaluation;
}

/** 默寫這一題要不要算答對：寫對、而且沒看過答案（看答案後照著寫出來不算）。 */
export function recallScore(verdict: RecallVerdict, peeked: boolean): boolean {
  return verdict === 'right' && !peeked;
}

/**
 * 按「重寫」時：剛剛那次判錯（翻面已經看到標準字），之後照著寫對也算「看答案才寫出」。
 * 改判成寫對的（verdict 是 right）不受影響。還沒翻面就清畫布時 verdict 是 undefined。
 */
export function peekedAfterRetry(peeked: boolean, verdict: RecallVerdict | undefined): boolean {
  return peeked || verdict === 'wrong';
}

export interface RecallFeedback {
  /** wrong = 自己寫了但判錯（紅字）；neutral = 一般文字色；right = 寫對 */
  tone: 'wrong' | 'neutral' | 'right';
  text: string;
}

/** 翻面後的回饋文案。gaveUp = 這次是按「不會寫，看答案」翻面的。 */
export function recallFeedback(s: { passed: boolean; gaveUp: boolean; peeked: boolean; overridden: boolean }): RecallFeedback {
  if (s.gaveUp) return { tone: 'neutral', text: '這個字這樣寫，照著淡色的字寫一次看看' };
  if (!s.passed) {
    return { tone: 'wrong', text: '看起來寫錯了，亮起來的是漏掉的筆；跟淡色的標準寫法比比看，可以按「重寫」再試一次' };
  }
  if (s.peeked) return { tone: 'neutral', text: '照著寫出來了，這題記為「看答案才寫出」' };
  return { tone: 'right', text: s.overridden ? '好，這題記為寫對' : '寫對了！（跟標準寫法比對）' };
}

/**
 * 判斷默寫：沒寫任何有效的筆畫（可能在紙上或腦中寫）回傳 'none'，讓使用者自評；
 * 有寫就比對，通過 'right'、沒通過 'wrong'。
 */
export function judgeRecall(user: readonly Stroke[], referencePaths: readonly string[]): RecallJudgement {
  const valid = validStrokes(user);
  if (valid.length === 0 || referencePaths.length === 0) return { verdict: 'none', missing: [] };
  const normalized = normalizeToReference(valid, referencePaths);
  // 有寫但太小：算寫錯，每一筆都算漏掉
  if (!normalized) return { verdict: 'wrong', missing: referencePaths.map((_, i) => i) };
  // 連筆（相鄰兩筆接成一筆）也算對
  const evaluation = evaluateTrace(normalized, [...referencePaths], { ...RECALL_OPTIONS, allowJoined: true });
  if (evaluation.joined && looksLikeAnother(valid, referencePaths, evaluation.cost)) {
    // 寫成了別的字：整個字都亮起來
    return { verdict: 'wrong', missing: referencePaths.map((_, i) => i), evaluation };
  }
  return { verdict: evaluation.passed ? 'right' : 'wrong', missing: evaluation.missing, evaluation };
}
