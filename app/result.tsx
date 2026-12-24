import { Redirect, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Icon, KanaText, PrimaryButton, Screen, StatCard, TextLink } from '../src/components';
import { mustById } from '../src/data';
import { exitToHome } from '../src/nav/exitToHome';
import { shouldAskReminder } from '../src/notifications/reminderPlan';
import { syncRemindersFromStores, turnOnReminder } from '../src/notifications/syncReminders';
import { useSettingsStore } from '../src/store/settingsStore';
import { useSessionStore } from '../src/store/sessionStore';
import { peekedLine, resultCopy } from '../src/logic/resultCopy';
import { useTheme } from '../src/theme/useTheme';
import { useTopPad } from '../src/theme/layout';

/** 用時：不足 1 分顯示「1 分」，否則四捨五入成「N 分」。 */
function minutesLabel(ms: number): string {
  return `${Math.max(1, Math.round(ms / 60000))} 分`;
}

function describe(newCount: number, reviewCount: number, correct: number, total: number): string {
  // 快速辨識只答了還沒學的字時，沒有新字也沒有複習字
  if (newCount === 0 && reviewCount === 0) return `練習了 ${total} 題，答對 ${correct} 題。`;
  if (newCount > 0 && reviewCount > 0) return `學了 ${newCount} 個新字，也複習了 ${reviewCount} 個舊字。`;
  if (newCount > 0) return `學了 ${newCount} 個新字。`;
  return `複習了 ${reviewCount} 個字。`;
}

/** C2-10 練習結果 */
export default function ResultScreen() {
  const t = useTheme();
  const router = useRouter();
  const top = useTopPad(52);
  const result = useSessionStore((s) => s.result);
  const reminder = useSettingsStore((s) => s.reminder);
  const reminderAsked = useSettingsStore((s) => s.reminderAsked);

  // 只在第一次顯示提醒那一行（進來時決定，打開開關後不要馬上消失）
  const [showReminder] = useState(() => shouldAskReminder({ reminderAsked, enabled: reminder.enabled }));
  const [asking, setAsking] = useState(false);
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    if (showReminder && result) useSettingsStore.getState().setReminderAsked(true);
  }, [showReminder, result]);

  if (!result) return <Redirect href="/" />;
  const { summary } = result;
  const copy = resultCopy({
    mode: result.mode,
    groupId: result.groupId,
    newCount: summary.newCount,
    after: result.after,
    now: Date.now(),
    reviewCount: summary.reviewCount,
    items: summary.items,
  });
  const again = copy.again;
  const peeked = peekedLine(result.peekedKanaIds);

  // 這一輪剛好學完某一行：先看一行學完畫面，再回首頁
  const goHome = () => {
    if (result.completedRows.length > 0) router.replace('/row-done');
    else exitToHome(router);
  };

  // 打開時才要通知權限；被拒就讓開關彈回去，只留一行小字，不再跳第二個框
  const toggleReminder = async (next: boolean) => {
    if (!next) {
      useSettingsStore.getState().setReminder({ enabled: false });
      await syncRemindersFromStores();
      return;
    }
    setDenied(false);
    setAsking(true);
    const ok = await turnOnReminder();
    setAsking(false);
    setDenied(!ok);
  };

  return (
    <Screen>
      <View style={[styles.closeRow, { paddingTop: top }]}>
        <Pressable
          testID="result-close"
          accessibilityRole="button"
          accessibilityLabel="關閉"
          onPress={goHome}
          style={styles.close}
        >
          <Icon name="close" size={22} color={t.muted} />
        </Pressable>
      </View>
      <View style={styles.titleBox}>
        <Text style={[styles.title, { color: t.text }]}>{copy.title}</Text>
        <Text testID="result-desc" style={[styles.desc, { color: t.muted }]}>
          {copy.note ?? describe(summary.newCount, summary.reviewCount, summary.correct, summary.total)}
        </Text>
        {peeked ? (
          <Text testID="result-peeked" style={[styles.desc, { color: t.text }]}>
            {peeked}
          </Text>
        ) : null}
      </View>
      <View style={styles.stats}>
        <StatCard testID="stat-correct" value={`${summary.correct} / ${summary.total}`} label="答對" />
        <StatCard testID="stat-new" value={`${summary.newCount}`} label="新字" />
        <StatCard testID="stat-time" value={minutesLabel(summary.elapsedMs)} label="用時" />
      </View>
      <Text style={[styles.listTitle, { color: t.text }]}>下次複習</Text>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {summary.items.map((item) => (
          <View
            key={item.kanaId}
            testID={`result-item-${item.kanaId}`}
            style={[styles.item, { backgroundColor: t.flat, borderWidth: 0 }]}
          >
            <KanaText size={28} lineHeightRatio={1.2} style={styles.itemKana}>
              {mustById(item.kanaId).char}
            </KanaText>
            <Text
              style={[styles.itemState, { color: item.tone === 'wrong' ? t.wrongText : t.text }]}
            >
              {item.label}
            </Text>
            <Text style={[styles.itemWhen, { color: t.muted }]}>{item.when}再練</Text>
          </View>
        ))}
      </ScrollView>
      {showReminder ? (
        <View testID="reminder-ask" style={styles.ask}>
          <View style={styles.askRow}>
            <Text style={[styles.askTitle, { color: t.text }]}>每天 {reminder.time} 提醒我</Text>
            <Switch
              testID="reminder-ask-switch"
              accessibilityLabel={`每天 ${reminder.time} 提醒我`}
              value={asking || reminder.enabled}
              disabled={asking}
              onValueChange={toggleReminder}
              trackColor={{ false: t.track, true: t.accent }}
              thumbColor={t.knob}
              ios_backgroundColor={t.track}
            />
          </View>
          {denied ? (
            <Text testID="reminder-denied" style={[styles.askNote, { color: t.muted }]}>
              可以之後在設定開啟
            </Text>
          ) : null}
        </View>
      ) : null}
      <View style={styles.primary}>
        <PrimaryButton testID="result-home" label="回首頁" onPress={goHome} />
      </View>
      <View style={styles.secondary}>
        {copy.focus ? (
          <TextLink
            testID="result-focus"
            label={copy.focus.label}
            onPress={() => router.replace({ pathname: '/quiz', params: { mode: 'focus' } })}
          />
        ) : null}
        {again ? (
          <TextLink
            testID="result-again"
            label={again.label}
            onPress={() =>
              router.replace({
                pathname: '/quiz',
                params:
                  again.target.mode === 'confuse'
                    ? { mode: 'confuse', group: again.target.group }
                    : { mode: again.target.mode },
              })
            }
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  closeRow: { paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'flex-end' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  titleBox: { paddingTop: 8, paddingHorizontal: 24, gap: 6 },
  title: { fontSize: 28, fontWeight: '700' },
  desc: { fontSize: 15 },
  stats: { paddingTop: 20, paddingHorizontal: 24, flexDirection: 'row', gap: 10 },
  listTitle: { paddingTop: 22, paddingBottom: 8, paddingHorizontal: 24, fontSize: 15, fontWeight: '700' },
  list: { paddingHorizontal: 24, paddingBottom: 12, gap: 8 },
  item: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  itemKana: { width: 36 },
  itemState: { flex: 1, fontSize: 14 },
  itemWhen: { fontSize: 13 },
  ask: { paddingHorizontal: 24, paddingBottom: 10, gap: 2 },
  askRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  askTitle: { fontSize: 15 },
  askNote: { fontSize: 13 },
  primary: { paddingHorizontal: 24, paddingBottom: 6 },
  secondary: { paddingHorizontal: 24, paddingBottom: 30 },
});
