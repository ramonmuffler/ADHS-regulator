import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useApp } from './context';
import { Goat } from './Goat';
import { award, focusCandidate, id, pauseFocus, remainingMs, resumeFocus, updateTask } from './model';
import { Button, Card, Chip, Field, IconButton, Message, Progress, Screen, Section, Text, centered, styles } from './ui';

const durations = [2, 5, 10, 15];

export function FocusScreen() {
  const { data, today, update, startFocus, toast, open } = useApp();
  const [minutes, setMinutes] = useState('2');
  const [parking, setParking] = useState('');
  const [now, setNow] = useState(Date.now);
  const focus = data.focus;
  const task = focus ? data.tasks.find((item) => item.id === focus.taskId) : focusCandidate(data, today);
  const step = task?.steps.find((item) => !item.done);
  const seconds = focus ? Math.ceil(remainingMs(focus, now) / 1000) : 0;
  const expired = !!focus && !seconds;
  const ticking = focus?.endsAt != null && !expired;
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 380 || fontScale > 1.2 || data.settings.font !== 'normal';

  useEffect(() => {
    if (focus?.endsAt == null) return;
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [focus?.endsAt]);

  useEffect(() => {
    if (!expired || !focus?.endsAt) return;
    const end = focus.endsAt;
    update((previous) => award(previous, `focus-done:${end}`));
  }, [expired, focus?.endsAt, update]);

  function start() {
    const duration = Number(minutes);
    if (!Number.isInteger(duration) || duration < 1 || duration > 120) return;
    setNow(Date.now());
    startFocus(task?.id ?? null, duration);
  }

  function pauseOrResume() {
    setNow(Date.now());
    update((previous) => {
      if (!previous.focus) return previous;
      return { ...previous, focus: ticking ? pauseFocus(previous.focus, Date.now()) : resumeFocus(previous.focus, Date.now()) };
    });
  }

  function completeStep() {
    if (!task) return;
    const next = {
      ...task,
      steps: task.steps.map((item) => item.id === step?.id ? { ...item, done: true } : item),
      done: !step || !task.steps.some((item) => item.id !== step.id && !item.done),
    };
    update((previous) => award(updateTask(previous, next), step ? `step:${step.id}` : `done:${task.id}`));
    toast(next.done ? 'Die Aufgabe ist geschafft.' : 'Ein Schritt geschafft.');
  }

  function park() {
    if (!parking.trim()) return;
    const entry = { id: id(), title: parking.trim() };
    update((previous) => ({ ...previous, parking: [...previous.parking, entry] }));
    setParking('');
    toast('Für später festgehalten.');
  }

  const validMinutes = /^\d{1,3}$/.test(minutes) && Number(minutes) >= 1 && Number(minutes) <= 120;
  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const stepLabel = step?.title ?? task?.title ?? 'Bei einer Sache bleiben';

  return <Screen title="Fokus" subtitle="Eine Sache zurzeit.">
    <Card tint="dark" style={local.timerCard}>
      <View style={styles.between}>
        <View style={styles.flex}>
          <Text variant="caption" tone="lavender">{expired ? 'ZEIT ABGELAUFEN' : ticking ? 'JETZT IM FOKUS' : focus ? 'PAUSIERT' : 'DEIN NÄCHSTER SCHRITT'}</Text>
          <Text variant="section" tone="paper">{stepLabel}</Text>
          {step && task && <Text variant="small" tone="lavender">{task.title}</Text>}
        </View>
        {!compact && <Goat decorative settings={data.settings} size={64} animate={ticking} />}
      </View>
      {!!focus && <>
        <Text variant="timer" tone="paper" style={compact ? local.compactTimer : undefined}
          accessibilityLabel={`${Math.floor(seconds / 60)} Minuten und ${seconds % 60} Sekunden`}>{time}</Text>
        <Progress value={seconds / (focus.minutes * 60)} label="Verbleibende Fokuszeit" color="#C8A9F0" track="#554369" />
        {expired && <Text tone="lavender" style={centered}>Du entscheidest, wie es weitergeht.</Text>}
        <Button tone="light" icon={ticking ? 'pause' : 'play'} label={ticking ? 'Pausieren' : expired ? 'Noch einmal starten' : 'Fortsetzen'}
          onPress={pauseOrResume} />
      </>}
    </Card>

    {!focus && <Section title="Wie lange möchtest du starten?">
      <View style={styles.wrap}>
        {durations.map((duration) => <Chip key={duration} label={`${duration} Min.`} selected={minutes === String(duration)}
          onPress={() => setMinutes(String(duration))} />)}
      </View>
      <Field label="Eigene Dauer in Minuten" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" maxLength={3} />
      {!validMinutes && <Message>Wähle zwischen 1 und 120 Minuten.</Message>}
      <Button icon="play" label={validMinutes ? `${Number(minutes)} Minuten anfangen` : 'Fokus starten'} onPress={start} disabled={!validMinutes} />
    </Section>}

    {focus && <View style={styles.wrap}>
      {task && <Button tone="secondary" icon="check" label={step ? 'Schritt abhaken' : 'Aufgabe erledigt'} onPress={completeStep} />}
      <Button tone="secondary" label="Fokus beenden" onPress={() => update((previous) => ({ ...previous, focus: null }))} />
      {task && <Button tone="quiet" label="Aufgabe öffnen" onPress={() => open({ name: 'task', id: task.id })} />}
    </View>}

    <Section title="Für später">
      <Card>
        <Field label="Gedanken parken" placeholder="Was möchtest du später anschauen?" value={parking}
          onChangeText={setParking} maxLength={200} returnKeyType="done" onSubmitEditing={park} />
        <Button tone="secondary" label="Gedanken parken" icon="bookmark" onPress={park} disabled={!parking.trim()} />
        {data.parking.map((item) => <View key={item.id} style={styles.between}>
          <Text style={styles.flex}>{item.title}</Text>
          <IconButton name="x" label={`${item.title} entfernen`}
            onPress={() => update((previous) => ({ ...previous, parking: previous.parking.filter((entry) => entry.id !== item.id) }))} />
        </View>)}
      </Card>
    </Section>
  </Screen>;
}

const local = StyleSheet.create({
  timerCard: { padding: 19, gap: 16 },
  compactTimer: { fontSize: 45, lineHeight: 60 },
});
