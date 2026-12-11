import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useApp } from './context';
import { HomeGoat, TodayFlower } from './Garden';
import { InfoButton } from './Help';
import { routineStatus } from './Routines';
import { dateAt, focusCandidate, formatDay, id, newTask, nextAppointment, priorities, remainingMs, routineOn,
  updateTask } from './model';
import { TaskRow } from './Tasks';
import { Button, Card, Chip, Field, IconButton, LinkCard, Screen, Section,
  Text, colors, styles } from './ui';

export function Today() {
  const { data, today, now, open, selectTab, startFocus, welcome, dismissWelcome } = useApp();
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
    </View>

    <View style={[local.spread, wide && local.wide]}>
    <View style={[local.mainColumn, wide && { flex: 1.55 }]}>
    {!wide && <HomeGoat />}
    <CaptureForm />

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

function CaptureForm() {
  const [draft, setDraft] = useState('');
  const { update, toast, open, today, data } = useApp();
  const [mode, setMode] = useState<"task" | "thought">("task");
  function capture() {
    const title = draft.trim();
    if (!title) return;
    if (mode === 'thought') update((state) => ({ ...state, parking: [{ id: id(), title }, ...state.parking] }));
    else update((previous) => updateTask(previous, newTask(title)));
    setDraft('');
    toast(mode === 'thought' ? 'Im Journal gespeichert.' : 'In deiner Inbox gespeichert.');
  }
  return <Card tint="butter">
    <Text variant="section">Schnell erfassen</Text>
    <View style={styles.wrap}>
      <Chip label="Aufgabe" selected={mode === 'task'} onPress={() => setMode('task')} />
      <Chip label="Gedanke" selected={mode === 'thought'} onPress={() => setMode('thought')} />
      <Button tone="secondary" icon="calendar" label="Termin" onPress={() => open({ name: 'task', kind: 'appointment', date: today })} />
    </View>
    <Field label="Was möchtest du festhalten?" placeholder="Zum Beispiel Post öffnen" value={draft} onChangeText={setDraft}
      maxLength={150} returnKeyType="done" onSubmitEditing={capture} />
    <Button tone="secondary" icon="plus" label={mode === 'thought' ? 'Ins Journal' : 'In die Inbox'} onPress={capture} disabled={!draft.trim()} />
    {!!data.parking.length && <Button tone="quiet" icon="book-open" label="Journal öffnen" onPress={() => open({ name: 'journal' })} />}
  </Card>;
}

function emptyFocusCopy(goals: string[], hurdles: string[]) {
  if (hurdles.includes('Überforderung')) return 'Nimm dir nur eine Sache vor.';
  if (hurdles.includes('Zeit verlieren') || goals.includes('Zeit besser einschätzen')) return 'Der Timer zeigt, wie viel von den zwei Minuten übrig ist.';
  if (hurdles.includes('Vergessen') || goals.includes('Ans Erinnern denken')) return 'Halte erst einmal einen Gedanken in der Inbox fest.';
  if (goals.includes('Routinen aufbauen')) return 'Du kannst auch mit einem Schritt aus deiner Routine anfangen.';
  return 'Starte einen kurzen Timer für deine nächste Aufgabe.';
}

const local = StyleSheet.create({
  spread: { gap: 24 },
  wide: { flexDirection: "row", alignItems: "flex-start" },
  mainColumn: { gap: 20, minWidth: 0 },
  hero: { padding: 17, gap: 16 },
  heroSupport: { marginTop: 6 },
  priorities: { gap: 4, paddingVertical: 8 },
  calendarShortcut: { backgroundColor: colors.sky },
  noticeShortcut: { backgroundColor: colors.butter },
});
