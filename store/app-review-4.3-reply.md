# 回覆 Apple 4.3(a) Spam 退件（已於 2026-11-06 送出）

> 退件日期：2026-11-06。條款：Guideline 4.3(a) Design - Spam（二進位檔、後設資料或概念與你或其他開發者的 App 太像）。
> 用途：貼到 App Store Connect → App 審查 → 該提交項目 → 回覆訊息（Resolution Center）。英文正文整段貼。
> ⚠️ 標「請你確認」的句子，是我沒辦法從程式碼查證的事實，送出前請你逐句確認是真的，不要照貼。
> 這份是申覆與說明，不是修改 App。實際送出的版本把「請你確認」的句子改成只寫能從專案查證的事實（日日一字是手寫與漢字 App、壽司日檢是 JLPT 單字 App、本 App 描寫只是簡單引導、共用框架與設定頁版型），並拿掉「沒有共用學習內容檔案」這類查證不了的說法；其餘與下方正文相同。

## 正文（貼這段）

```
Hello App Review Team,

Thank you for your review. We would like to respectfully explain why "Kana 5min" (諧音五十音) is a distinct product, and ask you to reconsider the 4.3(a) decision.

WHAT MAKES THIS APP DIFFERENT
The core idea of this app is a mnemonic-first way to memorize hiragana and katakana for Traditional Chinese speakers. For every kana (basic, voiced and combined sounds), we wrote an original Traditional Chinese sound-alike pun (for example, "く" sounds like the Chinese word for "cry", shown as a short joke the learner can remember). These mnemonics are the central content of the app and are not copied from any other app. Around this core, the app provides:
- A 5-minute daily lesson that teaches 3 new kana at a time.
- Listening-first quizzes (the learner hears a sound and chooses the kana; romaji fades out as the learner improves).
- Spaced review that brings back wrong answers automatically.
- Side-by-side training for look-alike kana pairs (for example ぬ/め, シ/ツ).
- Long vowel, small tsu and combined-sound training with mora boxes.
- Katakana practice through loanwords.

OUR OTHER APPS
We are the developer of other learning apps, and they serve different purposes:
- 日日一字 (com.ptalk.hitofude): a handwriting practice app that scores each stroke and covers kanji. [請你確認這句描述符合現況]
- 壽司日檢: a JLPT vocabulary app. [請你確認這句描述符合現況]
Kana 5min is focused only on memorizing kana through mnemonics and listening. It does not contain kanji lessons, stroke scoring, or JLPT vocabulary. [請你確認：Kana 5min 有描寫練習作為學習的一步，但沒有筆畫評分與漢字課程]

ABOUT SIMILAR BINARY OR METADATA
Our apps are built with the same cross-platform framework (React Native/Expo) and share a common settings layout (contact us, rate the app, share), which can look similar at the binary level. The learning content, mnemonics, quizzes, screens, audio files and store descriptions of this app are different from our other apps. [請你確認：兩個 App 沒有共用同一套學習內容檔案或描述文字]

If the review team considers a specific app to be similar to this one, please tell us which app and which aspects, so that we can address them. We are happy to provide additional information or a longer demo video.

Thank you for your time and consideration.
```

## 送出前先決定
1. 走「回覆說明」（上面這份）還是「正式申覆（App Review Board）」？回覆最快、成本最低；被駁回再申覆。
2. 要不要同時調整商店文案，降低跟你其他 App 的重疊（描述、副標、關鍵字）？調整後的新文案要重新送審，不能一邊申覆一邊改。
3. 不要用同一個 build、同一份文案重複送審，Apple 的退件訊息提到重複送審會延長審查。
