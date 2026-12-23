// 學字 → 小測驗整輪共用一條進度條：總數＝新字步驟數＋測驗題數。純函式。

/** 學一個新字的步驟數：看與聽、筆順、描寫 */
export const STEPS_PER_NEW_KANA = 3;

export function roundProgress(input: {
  newCount: number;
  /** 已完成（含正在看的這一步）的學字步驟數 */
  learnSteps: number;
  questionCount: number;
  answered: number;
}): number {
  const { newCount, learnSteps, questionCount, answered } = input;
  const total = newCount * STEPS_PER_NEW_KANA + questionCount;
  return total > 0 ? Math.min(1, (learnSteps + answered) / total) : 0;
}

/**
 * 學字階段題目還沒建好，先估題數：每個新字 2 題、每個複習字 1 題、外來語題數。
 * 外來語用上限估：實際比較少時進度只會往前跳，不會倒退。
 */
export function estimateQuestionCount(input: { newCount: number; reviewCount: number; extraCount: number }): number {
  return input.newCount * 2 + input.reviewCount + input.extraCount;
}
