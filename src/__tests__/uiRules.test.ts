// 畫面層的文案與樣式規則：用原始碼掃描守住（專案沒有元件渲染測試工具）。
/* eslint-disable @typescript-eslint/no-explicit-any */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs: any = require('fs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path: any = require('path');

declare const __dirname: string;
const root: string = path.resolve(__dirname, '../..');
const read = (f: string): string => fs.readFileSync(path.join(root, f), 'utf8');

describe('畫面文案與樣式', () => {
  it('新字頁有慢速播放按鈕，提示講得出它在哪', () => {
    const s = read('app/learn/intro.tsx');
    expect(s).toContain('testID="play-slow"');
    expect(s).toContain('下面的慢速播放可以放慢');
    expect(s.match(/<SlowPlay /g)).toHaveLength(2);
  });
  it('付費畫面不提免廣告', () => {
    for (const f of ['app/punpack.tsx', 'src/components/PunUnlockSheet.tsx']) {
      expect(read(f)).not.toContain('免廣告');
    }
  });
  it('結算頁只有一顆實心主按鈕、提醒用開關、拒絕後不再跳框', () => {
    const s = read('app/result.tsx');
    expect(s.match(/<PrimaryButton/g)).toHaveLength(1);
    expect(s).toContain('<Switch');
    expect(s).not.toContain('Alert');
    expect(s).toContain('可以之後在設定開啟');
  });
  it('描寫通過用答對色；提示泡泡只剩新字頁', () => {
    const trace = read('app/learn/trace.tsx');
    expect(trace).toContain('color: t.correctText');
    expect(trace).not.toContain('CoachTip');
    // 跳過不是描好：不能顯示「描得很好」
    expect(trace).toContain('label="先跳過" onPress={skip}');
    expect(read('app/learn/stroke.tsx')).not.toContain('CoachTip');
    expect(read('app/learn/intro.tsx')).toContain('CoachTip');
  });
  it('連續天數 0 天不顯示', () => {
    expect(read('app/(tabs)/index.tsx')).toContain('{streak > 0 ? (');
  });
  it('解鎖諧音是文字連結；資料卡用 flat；恢復購買列沒有箭頭', () => {
    expect(read('src/components/PunCard.tsx')).toContain('label="解鎖這句諧音 ›"');
    const settings = read('app/(tabs)/settings.tsx');
    expect(settings).toMatch(/<Card flat>[\s\S]{0,200}學習紀錄只存在這支手機上/);
    const restore = settings.slice(settings.indexOf('testID="row-restore"'), settings.indexOf('<Section title="資料">'));
    expect(restore).not.toContain('chevronRight');
  });
  it('畢業頁、導覽、歡迎頁的文案，歡迎頁直接進第一課', () => {
    const g = read('app/graduate.tsx');
    expect(g).toContain('清音全部學完了');
    expect(g).toContain('下一步：背日檢單字');
    expect(g).not.toContain('你都讀得出來');
    expect(read('app/tour.tsx')).not.toContain('開始學習');
    const w = read('app/welcome.tsx');
    expect(w).toContain('開始第一課');
    expect(w).toContain("startDailyAndGo(router, 'replace')");
  });
});
