// 首頁主按鈕與連結要顯示什麼。一頁最多一顆實心主按鈕。純函式。

import { MAX_REVIEW_PER_ROUND, NEW_PER_SESSION } from './session';

export type HomeAction = 'resume' | 'review' | 'start' | 'learnNew';

export interface HomeCta {
  /** 實心主按鈕；null = 沒有（今天的新字學完、也沒有要複習的字） */
  primary: { action: 'resume' | 'review' | 'start'; label: string } | null;
  /** 學新字的文字連結 */
  learnLink: { action: 'learnNew'; label: string } | null;
  /** 中間改顯示完成狀態的文字；null = 顯示下一個新字 */
  doneTitle: string | null;
}

export function homeCta(input: {
  /** 有中途離開存起來的練習 */
  saved: boolean;
  dueCount: number;
  /** 還有沒學的新字 */
  hasNext: boolean;
  /** 今天已經學過新字 */
  learnedToday: boolean;
  newCount: number;
  goalMinutes: number;
}): HomeCta {
  const { saved, dueCount, hasNext, learnedToday, newCount, goalMinutes } = input;
  if (saved) {
    return { primary: { action: 'resume', label: '繼續今天的練習' }, learnLink: null, doneTitle: null };
  }
  const done = hasNext && learnedToday;
  const more = `還想多學 ${newCount || NEW_PER_SESSION} 個`;
  if (dueCount > 0) {
    return {
      primary: { action: 'review', label: `先複習 ${Math.min(dueCount, MAX_REVIEW_PER_ROUND)} 個字` },
      learnLink: hasNext ? { action: 'learnNew', label: learnedToday ? more : '學新字' } : null,
      doneTitle: done ? '今天的新字學完了' : null,
    };
  }
  if (done) {
    return { primary: null, learnLink: { action: 'learnNew', label: more }, doneTitle: '今天的新字學完了，明天見' };
  }
  return {
    primary: hasNext ? { action: 'start', label: `開始今天的 ${goalMinutes} 分鐘` } : null,
    learnLink: null,
    doneTitle: null,
  };
}
