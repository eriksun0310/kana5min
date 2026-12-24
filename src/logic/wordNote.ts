// 例字卡下方的一行說明：例字用到主線沒教的寫法（ー、ッ、小字、濁音、半濁音）時才有。純函式。

import type { Word } from '../data/types';

const YOUON = 'ゃゅょャュョ';
const SMALL_VOWEL = 'ぁぃぅぇぉァィゥェォ';
const DAKUTEN = '\u3099';
const HANDAKUTEN = '\u309a';

function describeChar(ch: string): string | null {
  if (ch === 'ー') return 'ー 是長音，把前一個音拉長';
  if (ch === 'っ' || ch === 'ッ') return `${ch} 是促音，停一拍`;
  if (YOUON.includes(ch)) return `${ch} 是拗音，和前一個字合成一個音`;
  if (SMALL_VOWEL.includes(ch)) return `${ch} 是小字，和前一個字合成一個音`;
  const parts = ch.normalize('NFD');
  if (parts.includes(DAKUTEN)) return '゛是濁音';
  if (parts.includes(HANDAKUTEN)) return '゜是半濁音';
  return null;
}

/** 例字不含上述寫法回傳 undefined；有的話優先用詞庫的 note，沒有就依字元合併成一行。 */
export function exampleWordNote(word: Pick<Word, 'text' | 'note'>): string | undefined {
  const found = [...new Set([...word.text].map(describeChar).filter((s): s is string => s !== null))];
  if (found.length === 0) return undefined;
  return word.note ?? found.join('；');
}
