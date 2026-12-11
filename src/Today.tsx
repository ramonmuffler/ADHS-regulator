import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useApp } from './context';
import { useReducedMotion } from './motion';
import { HomeGoat, TodayFlower } from './Garden';
import { InfoButton } from './Help';
import { routineStatus } from './Routines';
import { addDays, dateAt, focusCandidate, formatDay, id, newTask, nextAppointment, priorities, remainingMs, routineOn,
  updateTask, validDay, validTime } from './model';
import { TimePicker } from './TimePicker';
import { TaskRow } from './Tasks';
import { Button, Card, Chip, Field, IconButton, LinkCard, Screen, Section,
  Text, colors, styles } from './ui';

export function Today() {
  const { data, today, now, open, selectTab, startFocus, welcome, dismissWelcome } = useApp();
  const [captureOpen, setCaptureOpen] = useState(false);
  const reduced = useReducedMotion(data.settings.reduceMotion);
  const wide = useWindowDimensions().width >= 1024;
  const picks = priorities(data, today);
  const fixed = data.tasks.filter((task) => task.skippedOn !== today && !picks.includes(task) &&
    task.due === today)
    .sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'));
  const routines = data.routines.filter((routine) => routineOn(routine, today))
    .sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'));
  const otherTasks = data.tasks.filter((task) => task.kind === 'task' && !task.done && task.skippedOn !== today
    && (!task.due || task.due <= today) && !picks.includes(task) && !fixed.includes(task));
  const candidate = focusCandidate(data, today);
  const step = candidate?.steps.find((item) => !item.done)?.title ?? candidate?.title;
  const appointment = nextAppointment(data.tasks, now);
  const rhythmLabel = data.settings.workdays.includes(now.getDay())
    ? `${data.settings.rhythm} · ${data.settings.start}–${data.settings.end}` : 'Freier Tagesrhythmus';
  const currentFocus = data.focus;
  const lead = appointment?.lead ?? data.settings.lead;
  const depart = appointment?.due && appointment.time ? new Date(dateAt(appointment.due, appointment.time).getTime() - lead * 60_000) : null;
  const departLabel = depart && lead > 0
    ? (depart <= now ? 'Zeit zum Losgehen oder Bereitmachen' : `Bereitmachen ab ${depart.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })}`)
    : undefined;
  const focusText = step ?? emptyFocusCopy(data.settings.goals, data.settings.hurdles);

  return <Screen wide>
    <View style={styles.between}>
      <View style={styles.flex}>
        <Text variant="caption" tone="purple">{formatDay(today, { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}</Text>
        <Text variant="title" accessibilityRole="header">Heute</Text>
        <Text variant="small" tone="muted">{rhythmLabel}</Text>
      </View>
      <View style={styles.row}>
        <InfoButton topic="today" />
        <IconButton name="bell" label={data.notices.some((notice) => !notice.read) ? 'Mitteilungen öffnen, neue Mitteilungen' : 'Mitteilungen öffnen'}
          style={data.notices.some((notice) => !notice.read) ? local.noticeShortcut : undefined} onPress={() => open({ name: 'notices' })} />
      </View>
    </View>
    <View style={styles.wrap}>
      <Button tone="secondary" icon="calendar" label="Kalender" style={local.calendarShortcut} onPress={() => open({ name: 'calendar' })} />
      <IconButton name="plus" label="Schnell erfassen" style={local.captureButton} onPress={() => setCaptureOpen(true)} />
    </View>
    <Modal visible={captureOpen} transparent animationType={reduced ? 'none' : 'slide'} onRequestClose={() => setCaptureOpen(false)}>
      <View style={local.scrim}>
        <View style={local.sheet} accessibilityViewIsModal>
          <View style={styles.between}>
            <Text variant="section" accessibilityRole="header" style={styles.flex}>Schnell erfassen</Text>
            <IconButton name="x" label="Schnellerfassung schliessen" onPress={() => setCaptureOpen(false)} />
          </View>
          <ScrollView style={local.wizardScroll} keyboardShouldPersistTaps="handled">
            <CaptureForm close={() => setCaptureOpen(false)} />
          </ScrollView>
        </View>
      </View>
    </Modal>
    <View style={styles.wrap}>
      <Button tone="quiet" icon="book-open" label="Journal" onPress={() => open({ name: 'journal' })} />
    </View>

    <View style={[local.spread, wide && local.wide]}>
    <View style={[local.mainColumn, wide && { flex: 1.55 }]}>
    {!wide && <HomeGoat />}

    <Section title="Heute fest eingeplant">
      {!picks.length && !fixed.length && !routines.length && <Card tint="sky"><Text>Heute ist noch nichts fest eingeplant.</Text></Card>}
        {routines.map((routine) => {
        const status = routineStatus(routine, today);
        return <LinkCard key={routine.id} title={routine.title} tint={status.tint} icon={status.icon}
          detail={['Routine', routine.time, status.label].filter(Boolean).join(' · ')}
          onPress={() => open({ name: 'routine', id: routine.id })} />;
      })}
    {picks.length > 0 && <Card tint="rose" style={local.priorities}>
        <Text variant="label">Für heute vorgesehen</Text>
        {picks.map((task) => <TaskRow key={task.id} task={task} />)}
      </Card>}
      {fixed.map((task) => <TaskRow key={task.id} task={task} hint={task.id === appointment?.id ? departLabel : undefined} />)}
    </Section>

    {otherTasks.length > 0 && <Section title="Weitere offene Aufgaben">
      <Text variant="small" tone="muted">Aus der Inbox und aus deinen bisherigen Plänen.</Text>
      {otherTasks.slice(0, 5).map((task) => <TaskRow key={task.id} task={task} />)}
      {otherTasks.length > 5 && <Button label="Alle offenen Aufgaben" tone="quiet" onPress={() => selectTab('tasks')} />}
    </Section>}
    </View>
    <View style={[local.mainColumn, wide && { flex: 1 }]}>
    {wide && <HomeGoat />}
    <Card tint="dark" style={local.hero}>
      <View style={styles.flex}>
        <Text variant="section" tone="paper">Ein kleiner Schritt reicht.</Text>
        <Text variant="small" tone="lavender" style={local.heroSupport}>{focusText}</Text>
      </View>
      <Button tone="light" icon="play" label={currentFocus
        ? remainingMs(currentFocus, now.getTime()) === 0 ? 'Fokus ansehen' : 'Zum Fokus'
        : '2 Minuten anfangen'}
        onPress={() => currentFocus ? selectTab('focus') : startFocus(candidate?.id ?? null)} />
    </Card>

    <TodayFlower />
    {welcome && <Card tint="mint">
      <Text variant="section">Schön, dass du wieder da bist.</Text>
      <Text>Du kannst dort anfangen, wo es heute für dich passt.</Text>
      <Button tone="secondary" label="Mit heute starten" icon="arrow-right" onPress={dismissWelcome} />
    </Card>}

    {appointment && appointment.due !== today && <Section title="Nächster Termin">
      <TaskRow task={appointment} hint={departLabel} />
    </Section>}
    </View></View>
  </Screen>;
}

function CaptureForm({ close }: { close: () => void }) {
  const [draft, setDraft] = useState('');
  const { update, toast, today } = useApp();
  const [mode, setMode] = useState<"task" | "thought" | "appointment" | null>(null);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('');
  const valid = !!draft.trim() && (mode !== 'appointment' || (validDay(date) && validTime(time)));
  function capture() {
    const title = draft.trim();
    if (!valid) return;
    if (mode === 'thought') update((state) => ({ ...state, parking: [{ id: id(), title }, ...state.parking] }));
    else {
      const task = newTask(title, mode === 'appointment' ? 'appointment' : 'task');
      update((previous) => updateTask(previous, mode === 'appointment' ? { ...task, due: date, time } : task));
    }
    close();
    toast(mode === 'thought' ? 'Im Journal gespeichert.' : mode === 'appointment' ? 'Termin gespeichert.' : 'In deiner Inbox gespeichert.');
  }
  if (!mode) return <View style={local.wizardBody}>
    <LinkCard title="Aufgabe" icon="check-square" tint="mint" onPress={() => setMode('task')} />
    <LinkCard title="Gedanke" icon="book-open" tint="lavender" onPress={() => setMode('thought')} />
    <LinkCard title="Termin" icon="calendar" tint="peach" onPress={() => setMode('appointment')} />
  </View>;
  return <View style={local.wizardBody}>
    <Button tone="quiet" icon="arrow-left" label="Eintragsart wechseln" onPress={() => setMode(null)} />
    <Field label={mode === 'thought' ? 'Dein Gedanke' : mode === 'appointment' ? 'Dein Termin' : 'Deine Aufgabe'} value={draft} onChangeText={setDraft}
      maxLength={mode === 'thought' ? 200 : 150} returnKeyType="done" onSubmitEditing={capture} />
    {mode === 'appointment' && <>
      <View style={styles.wrap}>
        <Chip label="Heute" selected={date === today} onPress={() => setDate(today)} />
        <Chip label="Morgen" selected={date === addDays(today, 1)} onPress={() => setDate(addDays(today, 1))} />
      </View>
      <Field label="Datum (JJJJ-MM-TT)" value={date} onChangeText={setDate} maxLength={10} />
      <TimePicker label="Uhrzeit" value={time} onChange={setTime} />
    </>}
    <Button icon="plus" label={mode === 'thought' ? 'Ins Journal' : mode === 'appointment' ? 'Termin speichern' : 'In die Inbox'}
      onPress={capture} disabled={!valid} />
  </View>;
}

function emptyFocusCopy(goals: string[], hurdles: string[]) {
  if (hurdles.includes('Überforderung')) return 'Nimm dir nur eine Sache vor.';
  if (hurdles.includes('Zeit verlieren') || goals.includes('Zeit besser einschätzen')) return 'Der Timer zeigt, wie viel von den zwei Minuten übrig ist.';
  if (hurdles.includes('Vergessen') || goals.includes('Ans Erinnern denken')) return 'Halte erst einmal einen Gedanken in der Inbox fest.';
  if (goals.includes('Routinen aufbauen')) return 'Du kannst auch mit einem Schritt aus deiner Routine anfangen.';
  return 'Starte einen kurzen Timer für deine nächste Aufgabe.';
}

const local = StyleSheet.create({
  captureButton: { backgroundColor: colors.mint },
  scrim: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#293D3066' },
  sheet: { width: '100%', maxWidth: 460, maxHeight: '70%', padding: 16, paddingBottom: 24, gap: 12,
    borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: colors.bg },
  wizardScroll: { flexGrow: 0, flexShrink: 1 },
  wizardBody: { gap: 8 },
  spread: { gap: 24 },
  wide: { flexDirection: "row", alignItems: "flex-start" },
  mainColumn: { gap: 20, minWidth: 0 },
  hero: { padding: 17, gap: 16 },
  heroSupport: { marginTop: 6 },
  priorities: { gap: 4, paddingVertical: 8 },
  calendarShortcut: { backgroundColor: colors.sky },
  noticeShortcut: { backgroundColor: colors.butter },
});
