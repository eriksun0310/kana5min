import { strokesOf } from '../../data/strokes';
import { judgeRecall, recallScore } from '../recallJudge';
import { samplePath, type Stroke } from '../trace';
import { judgeTrace } from '../traceJudge';

const refsOf = (c: string) => strokesOf(c)!.strokes;
const exact = (c: string): Stroke[] => refsOf(c).map((d) => samplePath(d));
/** 把第 i 筆和下一筆接成一筆 */
const joined = (c: string, i: number): Stroke[] => {
  const s = exact(c);
  return [...s.slice(0, i), [...s[i], ...s[i + 1]], ...s.slice(i + 2)];
};

describe('連筆', () => {
  it.each([
    ['う', 0],
    ['い', 0],
    ['な', 2],
    ['こ', 0],
    ['り', 0],
  ])('%s 接筆：默寫與描寫都判對', (c, i) => {
    expect(judgeRecall(joined(c, i), refsOf(c)).verdict).toBe('right');
    expect(judgeTrace(joined(c, i), c).passed).toBe(true);
  });

  it('接筆版不能讓別的字蒙混：寫 ろ 不算 ら、寫 ぱ 不算 ば', () => {
    expect(judgeRecall(exact('ろ'), refsOf('ら')).verdict).toBe('wrong');
    expect(judgeRecall(exact('ぱ'), refsOf('ば')).verdict).toBe('wrong');
  });

  it('接筆之後又漏掉別的筆：判錯', () => {
    expect(judgeRecall(joined('な', 2).slice(1), refsOf('な')).verdict).toBe('wrong');
  });
});

describe('默寫看過答案', () => {
  it('看答案後照抄寫對：計分為錯；沒看過答案才算對', () => {
    const { verdict } = judgeRecall(exact('う'), refsOf('う'));
    expect(verdict).toBe('right');
    expect(recallScore(verdict, true)).toBe(false);
    expect(recallScore(verdict, false)).toBe(true);
  });
});

describe('描寫成同組的易混淆字', () => {
  it.each([
    ['る', 'ろ', 'h-ro'],
    ['ね', 'れ', 'h-re'],
    ['は', 'ほ', 'h-ho'],
    ['さ', 'き', 'h-ki'],
  ])('%s 描成 %s：沒過，回報比較像哪個字', (target, drawn, id) => {
    const r = judgeTrace(exact(drawn), target);
    expect(r.passed).toBe(false);
    expect(r.confusedWith).toBe(id);
    expect(r.confusedTip).toBeTruthy();
  });

  it('正確描寫一定過', () => {
    for (const c of ['る', 'ろ', 'ね', 'れ', 'は', 'ほ', 'ば', 'ぱ', 'さ', 'き']) {
      expect(judgeTrace(exact(c), c)).toMatchObject({ passed: true });
    }
  });
});
