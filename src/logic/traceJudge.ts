// 描寫畫面用的判定：逐筆比對（traceShape）之外，再擋掉「描成同組的易混淆字」
// （例如在 る 上面描成沒有圈的 ろ，逐筆比對的寬容度分不出來）。純函式。
import { allKana, byId } from '../data';
import { confusableGroups, type ConfusableGroup } from '../data/confusables';
import { strokesOf } from '../data/strokes';
import type { Stroke } from './trace';
import { evaluateTrace, type TraceEvaluation } from './traceShape';

export interface TraceJudgement extends TraceEvaluation {
  /** 看起來比較像的那個字（Kana id）；有值代表因此沒過 */
  confusedWith?: string;
  /** confusedWith 所屬字組的「差在哪裡」說明 */
  confusedTip?: string;
}

const evaluateChar = (userStrokes: Stroke[], char: string) =>
  evaluateTrace(userStrokes, strokesOf(char)?.strokes ?? [], { allowJoined: true });

/** 靠接筆才過時的防線：同樣的筆跡不用接筆、不多不漏就更像另一個字，就不算。 */
function looksLikeAnother(userStrokes: Stroke[], char: string, cost: number): boolean {
  return allKana.some((k) => {
    const refs = k.char === char ? undefined : strokesOf(k.char)?.strokes;
    if (!refs) return false;
    const r = evaluateTrace(userStrokes, refs, { allowMiss: 0, maxExtra: 0 });
    return r.passed && r.cost < cost;
  });
}

export function judgeTrace(userStrokes: Stroke[], char: string): TraceJudgement {
  const target = evaluateChar(userStrokes, char);
  if (!target.passed) return target;
  if (target.joined && looksLikeAnother(userStrokes, char, target.cost)) {
    return { ...target, passed: false, reason: 'shape' };
  }

  let best: { id: string; group: ConfusableGroup; cost: number } | undefined;
  for (const group of confusableGroups) {
    if (!group.members.some((id) => byId(id)?.char === char)) continue;
    for (const id of group.members) {
      const other = byId(id);
      if (!other || other.char === char || !strokesOf(other.char)) continue;
      const r = evaluateChar(userStrokes, other.char);
      // 對上的筆比目標字少（解釋不了使用者畫的全部內容），或要靠漏掉更多筆才過（例如 ば 少一點去配 ぱ），
      // 平均成本低也不算「比較像」
      if (!r.passed || r.matched.length < target.matched.length || r.missing.length > target.missing.length) continue;
      if (r.cost < (best?.cost ?? target.cost)) best = { id, group, cost: r.cost };
    }
  }
  return best ? { ...target, passed: false, reason: 'shape', confusedWith: best.id, confusedTip: best.group.tip } : target;
}
