import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { bundleIntervalMs, focusSubject, settleFocus } from './activity';
import { useApp } from './context';
import { useReducedMotion } from './motion';
import { HelpScreen, InfoButton } from './Help';
import { award, focusCandidate, formatDay, id, pauseFocus, remainingMs, resumeFocus, toggleTaskDone, updateTask, type FocusSubject } from './model';
import { Button, Card, Chip, ChoiceRow, Field, LinkCard, Message, Progress, Screen, Section, Text, colors, confirmAction, styles } from './ui';

const durations = [2, 5, 10, 15];
const categories = [
  { id: 'free', label: 'Frei' }, { id: 'task', label: 'Aufgaben' },
  { id: 'routine', label: 'Routinen' }, { id: 'thought', label: 'Gedanken' },
] as const;
type Category = (typeof categories)[number]['id'];

export function FocusScreen() {
  const { data, today, update, startFocus, toast, open } = useApp();
  const [minutes, setMinutes] = useState('2');
  const [parking, setParking] = useState('');
  const [selection, setSelection] = useState<{ category: Category; id?: string }>();
  const [switching, setSwitching] = useState(false);
  const [nextFocus, setNextFocus] = useState<{ target: FocusSubject | null; duration: number }>();
  const [now, setNow] = useState(Date.now);
  const reduced = useReducedMotion(data.settings.reduceMotion);
  const focus = data.focus;
  const active = focus ? focusSubject(focus) : null;
  const suggested = focusCandidate(data, today);
  const category = selection?.category ?? active?.kind ?? (suggested ? 'task' : 'free');
  const options = category === 'task' ? data.tasks.filter((task) => task.kind === 'task' && !task.done)
    : category === 'routine' ? data.routines : category === 'thought' ? data.parking : [];
  const candidate = options.find((entry) => entry.id === (selection?.id ?? active?.id ?? suggested?.id));
  const picked: FocusSubject | null = category !== 'free' && candidate ? { kind: category, id: candidate.id } : null;
  const task = active?.kind === 'task' ? data.tasks.find((entry) => entry.id === active.id) : undefined;
  const routine = active?.kind === 'routine' ? data.routines.find((entry) => entry.id === active.id) : undefined;
  const thought = active?.kind === 'thought' ? data.parking.find((entry) => entry.id === active.id) : undefined;
  const parked = data.parking.filter((entry) => !entry.focusedOn);
  const reviewed = data.parking.filter((entry) => entry.focusedOn).sort((a, b) => b.focusedOn!.localeCompare(a.focusedOn!));
  const step = task?.steps.find((item) => !item.done);
  const routineStep = routine?.steps.find((item) => !routine.log[today]?.checked.includes(item.id));
  const seconds = focus && !focus.finished ? Math.ceil(remainingMs(focus, now) / 1000) : 0;
  const expired = !!focus && (seconds === 0 || !!focus.finished);
  const needsAnswer = expired && !!task && !task.done && !focus?.taskConfirmed;
  const ticking = focus?.endsAt != null && !expired;
  const uncredited = focus && !focus.finished ? Math.max(0, focus.minutes * 60_000 - remainingMs(focus, now) - (focus.creditedMs ?? 0)) : 0;
  const toBundle = data.garden.focusRemainderMs + uncredited;
  const milestone = toBundle >= bundleIntervalMs || (expired && !focus?.finished);

  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [ticking]);

  useEffect(() => {
    if (milestone) update((current) => current);
  }, [milestone, update]);

  const validMinutes = /^\d{1,3}$/.test(minutes) && Number(minutes) >= 1 && Number(minutes) <= 120;
  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const canStart = validMinutes && (category === 'free' || !!picked);

  function start(target: FocusSubject | null, duration: number) {
    setNow(Date.now());
    setSwitching(false);
    if (switching && task && !task.done && !focus?.taskConfirmed && (target?.kind !== 'task' || target.id !== task.id)) {
      setNextFocus({ target, duration });
      update((state) => settleFocus(state, Date.now(), true));
      return;
    }
    startFocus(target, duration);
  }

  function answerTask(done: boolean) {
    if (!task) return;
    setSwitching(false);
    update((state) => {
      if (done) return toggleTaskDone(state, task.id);
      return state.focus ? { ...state, focus: { ...state.focus, taskConfirmed: true } } : state;
    });
    if (!nextFocus) return;
    const { target, duration } = nextFocus;
    setNextFocus(undefined);
    startFocus(target, duration);
  }

  function pauseOrResume() {
    if (!focus) return;
    if (expired) { start(active, focus.minutes); return; }
    setNow(Date.now());
    update((previous) => {
      if (!previous.focus) return previous;
      return { ...previous, focus: ticking ? pauseFocus(previous.focus, Date.now()) : resumeFocus(previous.focus, Date.now()) };
    });
  }

  function completeStep() {
    if (!task) return;
    const next = { ...task, steps: task.steps.map((item) => item.id === step?.id ? { ...item, done: true } : item),
      done: !step || !task.steps.some((item) => item.id !== step.id && !item.done) };
    update((previous) => award(updateTask(previous, next), step ? `step:${step.id}` : `done:${task.id}`));
    toast(next.done ? 'Die Aufgabe ist geschafft.' : 'Ein Schritt geschafft.');
  }

  function park() {
    if (!parking.trim()) return;
    const entry = { id: id(), title: parking.trim() };
    update((previous) => ({ ...previous, parking: [entry, ...previous.parking] }));
    setParking('');
    toast('Gedanken für später gespeichert.');
  }

  const picker = <Card tint="lavender">
      <Section title="Fokusziel auswählen">
        <View style={styles.wrap}>{categories.map((item) => <Chip key={item.id} label={item.label} selected={category === item.id}
          onPress={() => setSelection({ category: item.id })} />)}</View>
        {category !== 'free' && (options.length ? <View style={styles.section}>{options.map((entry) =>
          <ChoiceRow key={entry.id} label={entry.title} checked={picked?.id === entry.id}
            onPress={() => setSelection({ category, id: entry.id })} />)}</View> : <Message>
          {category === 'thought' ? 'Parke unten einen Gedanken, um ihn hier zu wählen.' : 'Hier gibt es gerade keine offenen Einträge.'}
        </Message>)}
      </Section>
      <Section title="Dauer">
        <View style={styles.wrap}>{durations.map((duration) => <Chip key={duration} label={`${duration} Min.`} selected={minutes === String(duration)}
          onPress={() => setMinutes(String(duration))} />)}</View>
        <Field label="Eigene Dauer in Minuten" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" maxLength={3} />
        {!validMinutes && <Message>Wähle zwischen 1 und 120 Minuten.</Message>}
        <Button icon="play" label={switching ? 'Mit diesem Ziel starten' : 'Fokus starten'} onPress={() => start(picked, Number(minutes))} disabled={!canStart} />
      </Section>
    </Card>;

  return <Screen title="Fokus" subtitle="Wähle, worauf du dich konzentrieren möchtest." right={<InfoButton topic="focus" />}>
    {focus && <Card tint="dark" style={local.timerCard}>
      <Text variant="caption" tone="lavender">{expired ? 'ZEIT ABGELAUFEN' : ticking ? 'JETZT IM FOKUS' : 'PAUSIERT'}</Text>
      <Text variant="section" tone="paper">{task?.title ?? routine?.title ?? thought?.title ?? 'Freier Fokus'}</Text>
      {(step || routineStep) && <Text variant="small" tone="lavender">Nächster Schritt · {(step ?? routineStep)?.title}</Text>}
      <Text variant="timer" tone="paper" accessibilityLabel={`${Math.floor(seconds / 60)} Minuten und ${seconds % 60} Sekunden`}>{time}</Text>
      <Progress value={seconds / (focus.minutes * 60)} label="Verbleibende Fokuszeit" color="#F6ACD2" track="#584772" />
      <Button tone="light" icon={ticking ? 'pause' : 'play'} label={ticking ? 'Pausieren' : expired ? 'Noch einmal starten' : 'Fortsetzen'}
        onPress={pauseOrResume} disabled={needsAnswer} />
      <View style={styles.wrap}>
        <Button tone="light" label="Fokusziel wechseln" disabled={needsAnswer} onPress={() => {
          setMinutes(String(focus.minutes)); setSelection(undefined); setSwitching(true);
        }} />
        <Button tone="light" label={expired ? 'Schliessen' : 'Fokus beenden'} disabled={needsAnswer} onPress={() => {
          update((previous) => {
            const ended = settleFocus(previous, Date.now(), true);
            return !expired && task && !task.done && !ended.focus?.taskConfirmed ? ended : { ...ended, focus: null };
          });
          setSwitching(false);
        }} />
      </View>
    </Card>}
    {needsAnswer && task && <Card tint="mint">
      <Text variant="section">Hast du «{task.title}» erledigt?</Text>
      <View style={styles.wrap}>
        <Button label="Ja" icon="check" onPress={() => answerTask(true)} />
        <Button label="Nein" tone="secondary" onPress={() => answerTask(false)} />
      </View>
    </Card>}
    {focus && !needsAnswer && <View style={styles.wrap}>
      {task && <Button tone="secondary" icon="check" label={step ? 'Schritt abhaken' : 'Aufgabe abhaken'} onPress={completeStep} />}
      {routine && <Button tone="secondary" icon="repeat" label="Routine öffnen" onPress={() => open({ name: 'routine', id: routine.id })} />}
      {thought && <Button tone="secondary" icon="edit-3" label="Notiz zum Gedanken" onPress={() => open({ name: 'thought', id: thought.id })} />}
    </View>}

    {!focus && picker}
    <Modal visible={switching && !!focus && !needsAnswer} transparent animationType={reduced ? 'none' : 'slide'} onRequestClose={() => setSwitching(false)}>
      <View style={local.scrim}>
        <View style={local.sheet} accessibilityViewIsModal>
          <View style={styles.between}>
            <Text variant="section" style={styles.flex}>Fokusziel wechseln</Text>
            <Button label="Schliessen" tone="quiet" onPress={() => setSwitching(false)} />
          </View>
          <Message>Der bisherige Fokus zählt bis zum Wechsel weiter.</Message>
          <ScrollView style={local.sheetContent} keyboardShouldPersistTaps="handled">{picker}</ScrollView>
        </View>
      </View>
    </Modal>
    <Card tint="butter">
      <Text variant="label">Nächstes Rüeblibündel</Text>
      <Progress value={Math.min(1, toBundle / bundleIntervalMs)} label="Fortschritt zum nächsten Rüeblibündel" color="#9E561D" track="#FFFFFF" />
      <Message>Je fünf aktive Fokusminuten gibt es ein Bündel. Kurze Sitzungen zählen zusammen.</Message>
    </Card>

    <Section title="Gedanken für später">
      <Card tint="sky">
        <Field label="Neuer Gedanke" placeholder="Was möchtest du später anschauen?" value={parking}
          onChangeText={setParking} maxLength={200} returnKeyType="done" onSubmitEditing={park} />
        <Button tone="secondary" label="Gedanken parken" icon="bookmark" onPress={park} disabled={!parking.trim()} />
      </Card>
      {parked.map((entry) => <LinkCard key={entry.id} tint="sky" icon="bookmark" title={entry.title}
        detail={entry.note ? 'Mit Notiz' : 'Für später'} onPress={() => open({ name: 'thought', id: entry.id })} />)}
    </Section>
    <Section title="Nachgedacht">
      {reviewed.length ? reviewed.map((entry) => <LinkCard key={entry.id} tint="mint" icon="check" title={entry.title}
        detail={`${formatDay(entry.focusedOn!, { day: 'numeric', month: 'short', year: 'numeric' })} · ${entry.focusSessions?.length ?? 1}× Fokus${entry.note ? ' · Mit Notiz' : ''}`}
        onPress={() => open({ name: 'thought', id: entry.id })} />) : <Message>Hier findest du Gedanken wieder, für die du dir Fokuszeit genommen hast.</Message>}
    </Section>
  </Screen>;
}

export function ThoughtScreen({ thoughtId }: { thoughtId: string }) {
  const { data, update, toast, back, startFocus } = useApp();
  const thought = data.parking.find((entry) => entry.id === thoughtId);
  const [note, setNote] = useState(thought?.note ?? '');
  if (!thought) return <HelpScreen topic="focus" />;
  const active = data.focus && !data.focus.finished ? focusSubject(data.focus) : null;
  const inFocus = active?.kind === 'thought' && active.id === thoughtId;

  function save(next: string) {
    update((state) => ({ ...state, parking: state.parking.map((item) => item.id === thoughtId ? { ...item, note: next.trim() } : item) }));
  }

  return <Screen title="Gedanke" right={<InfoButton topic="focus" />}>
    <Card tint="sky"><Text variant="section">{thought.title}</Text>
      <Message>{thought.focusedOn ? `Zuletzt nachgedacht am ${formatDay(thought.focusedOn)}` : 'Für später geparkt'}</Message>
      {!!thought.focusSessions?.length && <Text variant="small">{thought.focusSessions.length} Fokuszeiten zu diesem Gedanken</Text>}
    </Card>
    <Field label="Meine Notiz" optional multiline maxLength={3000} value={note} onChangeText={(next) => { setNote(next); save(next); }}
      placeholder="Was ist dir dazu eingefallen?" />
    <Button label="Notiz speichern" icon="check" onPress={() => { save(note); toast('Notiz gespeichert.'); back(); }} />
    {!inFocus && <>
      <Button label="2 Minuten darüber nachdenken" icon="play" tone="secondary" onPress={() => startFocus({ kind: 'thought', id: thoughtId })} />
      <Button label="Gedanken löschen" tone="quiet" onPress={() => confirmAction('Gedanken löschen?', 'Die Notiz wird ebenfalls gelöscht.', 'Löschen', () => {
        update((state) => ({ ...state, parking: state.parking.filter((entry) => entry.id !== thoughtId) }));
        back();
      })} />
    </>}
  </Screen>;
}

const local = StyleSheet.create({
  timerCard: { padding: 18, gap: 12 },
  scrim: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#34254177' },
  sheet: { maxHeight: '88%', width: '100%', maxWidth: 620, alignSelf: 'center', backgroundColor: colors.bg,
    borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 16, gap: 8 },
  sheetContent: { flexGrow: 0, flexShrink: 1 },
});
