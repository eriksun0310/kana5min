import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { estimateQuestionCount, roundProgress, STEPS_PER_NEW_KANA } from '../logic/flowProgress';
import { MAX_WORDREAD_PER_ROUND, wordReadPool } from '../logic/wordRead';
import { useSessionStore } from '../store/sessionStore';

export interface LearnSnapshot {
  /** 單獨查看模式（詳情頁進來）：不動 session，返回用 router.back() */
  standalone: boolean;
  /** 目前要學的字；沒有時為 undefined（呼叫端回首頁） */
  kanaId: string | undefined;
  /** 這是第幾個新字（0 起算）與新字總數 */
  index: number;
  total: number;
  /** 進行中的練習是否存在（非 standalone 時必須為 true） */
  active: boolean;
  /** 整輪進度條：step 為 1（看與聽）、2（筆順）、3（描寫）；分母是新字步驟數＋測驗題數 */
  progressAt: (step: 1 | 2 | 3) => number;
}

/**
 * 學習畫面讀取「這個畫面對應哪一個字」。
 * 掛載時就把 session 的目前新字固定下來：步驟完成後 store 會先前進到下一個字，
 * 但這個畫面在轉場期間不該跟著變。
 */
export function useLearnSnapshot(): LearnSnapshot {
  const params = useLocalSearchParams<{ id?: string; standalone?: string }>();
  const [snap] = useState(() => {
    const s = useSessionStore.getState();
    return {
      active: s.active,
      index: s.newIndex,
      total: s.newKanaIds.length,
      kanaId: s.newKanaIds[s.newIndex] as string | undefined,
      questionCount: estimateQuestionCount({
        newCount: s.newKanaIds.length,
        reviewCount: s.reviewKanaIds.length,
        extraCount:
          wordReadPool(new Set([...s.learnedIds, ...s.newKanaIds])).length > 0 ? MAX_WORDREAD_PER_ROUND : 0,
      }),
    };
  });
  const standalone = params.standalone === '1' && !!params.id;
  return {
    standalone,
    kanaId: standalone ? params.id : snap.kanaId,
    index: snap.index,
    total: snap.total,
    active: snap.active,
    progressAt: (step) =>
      snap.total > 0
        ? roundProgress({
            newCount: snap.total,
            learnSteps: snap.index * STEPS_PER_NEW_KANA + step,
            questionCount: snap.questionCount,
            answered: 0,
          })
        : 0,
  };
}
