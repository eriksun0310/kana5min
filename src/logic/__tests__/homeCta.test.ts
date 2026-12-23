import { homeCta } from '../homeCta';

const base = { saved: false, dueCount: 0, hasNext: true, learnedToday: false, newCount: 3, goalMinutes: 5 };

describe('homeCta（首頁主按鈕與連結）', () => {
  it('今天還沒學：開始今天的 N 分鐘', () => {
    expect(homeCta(base)).toEqual({
      primary: { action: 'start', label: '開始今天的 5 分鐘' },
      learnLink: null,
      doneTitle: null,
    });
  });
  it('今天的新字學完：沒有主按鈕，只留「還想多學」連結', () => {
    expect(homeCta({ ...base, learnedToday: true })).toEqual({
      primary: null,
      learnLink: { action: 'learnNew', label: '還想多學 3 個' },
      doneTitle: '今天的新字學完了，明天見',
    });
  });
  it('有到期字：主按鈕先複習，學新字降為連結', () => {
    const c = homeCta({ ...base, dueCount: 10 });
    expect(c.primary).toEqual({ action: 'review', label: '先複習 10 個字' });
    expect(c.learnLink).toEqual({ action: 'learnNew', label: '學新字' });
    expect(c.doneTitle).toBeNull();
  });
  it('有到期字且今天學過：不說明天見', () => {
    const c = homeCta({ ...base, dueCount: 2, learnedToday: true });
    expect(c.learnLink?.label).toBe('還想多學 3 個');
    expect(c.doneTitle).toBe('今天的新字學完了');
  });
  it('到期超過一輪上限：按鈕寫實際會出的字數', () => {
    expect(homeCta({ ...base, dueCount: 35 }).primary?.label).toBe('先複習 20 個字');
  });
  it('有存檔：接續最優先', () => {
    const c = homeCta({ ...base, saved: true, dueCount: 5, learnedToday: true });
    expect(c.primary).toEqual({ action: 'resume', label: '繼續今天的練習' });
    expect(c.learnLink).toBeNull();
    expect(c.doneTitle).toBeNull();
  });
  it('全部學完、沒有要複習的：沒有按鈕（不放按不動的灰按鈕）', () => {
    const c = homeCta({ ...base, hasNext: false, newCount: 0 });
    expect(c.primary).toBeNull();
    expect(c.learnLink).toBeNull();
  });
});
