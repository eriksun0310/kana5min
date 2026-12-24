// 結果頁的文字與「再練」按鈕：依剛做完的練習種類，次要連結寫清楚再練什麼。純函式。

import { byId } from '../data';
import { confusableGroupById } from '../data/confusables';
import type { Progress } from '../data/types';
import { justLearnedIds } from './justLearned';

export type ResultMode = 'daily' | 'auto' | 'confuse' | 'focus';

export type AgainTarget =
  | { mode: 'auto' }
  | { mode: 'focus' }
  | { mode: 'confuse'; group: string };

export interface ResultCopy {
  /** 標題 */
  title: string;
  /** 取代預設說明的一行：這一輪還有幾個字 10 分鐘後要回來 */
  note: string | null;
  /** 「再練剛學的字」連結：只有今天的學習學了新字時才有 */
  focus: { label: string } | null;
  /** 次要連結：文字與去向；有 focus 時不再給第二個 */
  again: { label: string; target: AgainTarget } | null;
}

/** 默寫看過標準字才寫出的字，和「自己寫出」分開列；沒有就回傳 null。 */
export function peekedLine(kanaIds: readonly string[]): string | null {
  const chars = kanaIds.map((id) => byId(id)?.char).filter((c): c is string => !!c);
  return chars.length > 0 ? `看答案才寫出：${chars.join('、')}（下次會再出）` : null;
}

export function resultCopy(input: {
  mode: ResultMode;
  groupId: string | null;
  newCount: number;
  after: readonly Progress[];
  now: number;
  reviewCount?: number;
  /** 結果清單的下次複習時間（「10 分鐘後」「明天」…） */
  items?: readonly { when: string }[];
}): ResultCopy {
  const { mode, groupId, newCount, after, now, reviewCount = 0, items = [] } = input;
  const recent = justLearnedIds(after, now);
  const chars = recent.map((id) => byId(id)?.char).filter((c): c is string => !!c);

  if (mode === 'confuse' && groupId) {
    const g = confusableGroupById(groupId);
    return {
      title: '練習完成',
      note: null,
      focus: null,
      again: { label: g ? `再練一次這一組（${g.label}）` : '再練一次這一組', target: { mode: 'confuse', group: groupId } },
    };
  }
  if (mode === 'focus') {
    return {
      title: '練習完成',
      note: null,
      focus: null,
      again: { label: `再練一次這 ${recent.length} 個字`, target: { mode: 'focus' } },
    };
  }
  if (mode === 'daily') {
    const soon = items.filter((i) => i.when.endsWith('分鐘後')).length;
    const reviewOnly = newCount === 0;
    let title = reviewOnly ? '複習完了' : '今天完成了';
    if (soon > 0) title = reviewOnly ? `複習了 ${reviewCount} 個字` : `學完 ${newCount} 個新字`;
    const focus = newCount > 0 && chars.length > 0 ? { label: '再練剛學的字' } : null;
    return {
      title,
      note: soon > 0 ? `10 分鐘後回來複習 ${soon} 個` : null,
      focus,
      again: focus ? null : { label: '做一份自動練習（10 題）', target: { mode: 'auto' } },
    };
  }
  return {
    title: '練習完成',
    note: null,
    focus: null,
    again: { label: '再做一份自動練習', target: { mode: 'auto' } },
  };
}
