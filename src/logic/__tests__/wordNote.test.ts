import { allKana, exampleWordOf, wordById } from '../../data';
import { exampleWordNote } from '../wordNote';

describe('exampleWordNote', () => {
  it('只有清音的詞沒有說明（就算有 note 也不用）', () => {
    expect(exampleWordNote({ text: 'かお' })).toBeUndefined();
    expect(exampleWordNote({ text: 'カメラ', note: '別的備註' })).toBeUndefined();
  });

  it('詞庫有 note 就用 note', () => {
    expect(exampleWordNote({ text: 'コーヒー', note: '「ー」是長音。' })).toBe('「ー」是長音。');
  });

  it('沒有 note 依字元產生，重複的只說一次，多種合併成一行', () => {
    expect(exampleWordNote({ text: 'コーヒー' })).toBe('ー 是長音，把前一個音拉長');
    expect(exampleWordNote({ text: 'ベッド' })).toBe('゛是濁音；ッ 是促音，停一拍');
    expect(exampleWordNote({ text: 'シャツ' })).toBe('ャ 是拗音，和前一個字合成一個音');
    expect(exampleWordNote({ text: 'ソファ' })).toBe('ァ 是小字，和前一個字合成一個音');
    expect(exampleWordNote({ text: 'ぱん' })).toBe('゜是半濁音');
    expect(exampleWordNote({ text: 'きって' })).toBe('っ 是促音，停一拍');
  });

  it('實際例字：スキー、シャツ 都有說明', () => {
    for (const id of ['k-su', 'k-shi']) {
      const kana = allKana.find((k) => k.id === id)!;
      expect(exampleWordNote(exampleWordOf(kana)!)).toBeTruthy();
    }
    expect(wordById('w-ryama')?.meaning).toBe('駱馬（大羊駝）');
    expect(wordById('w-tanoshii')?.meaning).toBe('快樂的、好玩的');
    expect(wordById('w-ureshii')?.meaning).toBe('高興的');
  });
});
