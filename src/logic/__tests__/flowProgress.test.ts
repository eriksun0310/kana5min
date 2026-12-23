import { estimateQuestionCount, roundProgress } from '../flowProgress';

describe('整輪進度條', () => {
  const q = estimateQuestionCount({ newCount: 3, reviewCount: 0, extraCount: 0 });
  const at = (learnSteps: number, answered = 0, questionCount = q) =>
    roundProgress({ newCount: 3, learnSteps, questionCount, answered });

  it('題數估算：新字 2 題、複習字 1 題、加外來語', () => {
    expect(q).toBe(6);
    expect(estimateQuestionCount({ newCount: 3, reviewCount: 4, extraCount: 2 })).toBe(12);
  });
  it('學到第 3 個字不會滿；進測驗接著往下走，不歸零；答完才滿', () => {
    expect(at(7)).toBeCloseTo(7 / 15);
    expect(at(9)).toBeCloseTo(9 / 15);
    expect(at(9, 1)).toBeGreaterThan(at(9));
    expect(at(9, 6)).toBe(1);
  });
  it('外來語用上限估：實際題數較少時只往前跳', () => {
    expect(at(9, 0, 7)).toBeGreaterThanOrEqual(at(9, 0, 8));
  });
  it('沒有新字（複習、自動練習）就只看題目', () => {
    expect(roundProgress({ newCount: 0, learnSteps: 0, questionCount: 10, answered: 5 })).toBe(0.5);
    expect(roundProgress({ newCount: 0, learnSteps: 0, questionCount: 0, answered: 0 })).toBe(0);
  });
});
