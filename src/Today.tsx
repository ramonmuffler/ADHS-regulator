import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useApp } from './context';
import { HomeGoat, TodayFlower } from './Garden';
import { InfoButton } from './Help';
import { gardenTasks } from './garden-progress';
import { dateAt, focusCandidate, formatDay, newTask, nextAppointment, priorities, remainingMs, routineOn,
  routineProgress, toggleTaskDone, updateTask, type Task } from './model';
import { TaskRow } from './Tasks';
import { Button, Card, CheckRow, Field, IconButton, LinkCard, Progress, Screen, Section, SymbolTile,
  Text, colors, styles } from './ui';

export function Today() {
  const { data, today, now, open, selectTab, startFocus, welcome, dismissWelcome } = useApp();
  const picks = priorities(data, today);
  const otherTasks = gardenTasks(data.tasks, today).filter((task) => !picks.some((pick) => pick.id === task.id));
  const candidate = focusCandidate(data, today);
  const step = candidate?.steps.find((item) => !item.done)?.title ?? candidate?.title;
  const appointment = nextAppointment(data.tasks, now);
  const routine = data.routines.filter((item) => routineOn(item, today) && !item.log[today]?.status
    && routineProgress(item, today) < item.steps.length).sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'))[0];
  const rhythmLabel = data.settings.workdays.includes(now.getDay())
    ? `${data.settings.rhythm} · ${data.settings.start}–${data.settings.end}` : 'Freier Tagesrhythmus';
  const currentFocus = data.focus;
  const lead = appointment?.lead ?? data.settings.lead;
  const depart = appointment?.due && appointment.time ? new Date(dateAt(appointment.due, appointment.time).getTime() - lead * 60_000) : null;
  const departLabel = depart && lead > 0
    ? (depart <= now ? 'Zeit zum Losgehen oder Bereitmachen' : `Bereitmachen ab ${depart.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })}`)
    : undefined;
  const focusText = step ?? emptyFocusCopy(data.settings.goals, data.settings.hurdles);
  const completedReview = data.reflections.some((item) => item.day === today);

  return <Screen>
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
      <Button tone="secondary" icon="plus" label="Schnell erfassen" style={local.captureShortcut} onPress={() => open({ name: 'capture' })} />
    </View>

    {welcome && <Card tint="mint">
      <Text variant="section">Schön, dass du wieder da bist.</Text>
      <Text>Du kannst dort anfangen, wo es heute für dich passt.</Text>
      <Button tone="secondary" label="Mit heute starten" icon="arrow-right" onPress={dismissWelcome} />
    </Card>}

    <HomeGoat />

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

    <Section title="Meine Prioritäten" action={picks.length > 0 && <Text variant="small" tone="muted">{picks.length} / 3</Text>}>
      {picks.length ? <Card tint="rose" style={local.priorities}>
        {picks.map((task) => <TodayTask key={task.id} task={task} />)}
      </Card> : <LinkCard tint="rose" icon="star" title="Prioritäten auswählen" detail="Öffne eine Aufgabe und markiere sie als Priorität."
        onPress={() => selectTab('tasks')} />}
    </Section>
    {otherTasks.length > 0 && <Section title="Weitere Aufgaben heute">
      <Card style={local.priorities}>{otherTasks.map((task) => <TodayTask key={task.id} task={task} />)}</Card>
    </Section>}
    <TodayFlower />

    <Section title="Schnell erfassen">
      <CaptureForm />
    </Section>

    <Section title="Als Nächstes">
      {appointment ? <TaskRow task={appointment} hint={departLabel} /> :
        <LinkCard tint="peach" icon="calendar" title="Termin eintragen" detail="Hier erscheint dein nächster Termin."
          onPress={() => open({ name: 'task', kind: 'appointment' })} />}
      {routine ? <Card tint="mint">
        <View style={styles.between}>
          <SymbolTile icon="repeat" tint="mint" />
          <View style={styles.flex}>
            <Text variant="label">{routine.title}</Text>
            <Text variant="small" tone="mintInk">{routine.time ? `${routine.time} · ` : ''}{routineProgress(routine, today)} von {routine.steps.length} Schritten</Text>
          </View>
        </View>
        <Progress value={routineProgress(routine, today) / routine.steps.length} label="Routinenfortschritt" color={colors.mintInk} track={colors.paper} />
        <Button tone="secondary" label={routineProgress(routine, today) ? 'Routine fortsetzen' : 'Routine öffnen'}
          onPress={() => open({ name: 'routine', id: routine.id })} />
      </Card> : <LinkCard tint="mint" icon="repeat" title="Meine Routinen" detail="Checklisten für deinen Alltag."
        onPress={() => selectTab('routines')} />}
    </Section>

    <LinkCard icon="moon" title={completedReview ? 'Tagesabschluss ansehen' : 'Tag abschliessen'}
      detail="Ein kurzer Blick auf deinen Tag." onPress={() => open({ name: 'review' })} />
  </Screen>;
}

function TodayTask({ task }: { task: Task }) {
  const { open, update } = useApp();
  return <View style={styles.between}>
    <View style={styles.flex}><CheckRow label={task.title} checked={task.done}
      onPress={() => update((previous) => toggleTaskDone(previous, task.id))} /></View>
    <IconButton name="chevron-right" label={`${task.title} bearbeiten`} onPress={() => open({ name: 'task', id: task.id })} />
  </View>;
}

export function QuickCapture() {
  const { back } = useApp();
  return <Screen title="Schnell erfassen"><CaptureForm afterSave={back} /></Screen>;
}

function CaptureForm({ afterSave }: { afterSave?: () => void }) {
  const [draft, setDraft] = useState('');
  const { update, toast } = useApp();
  function capture() {
    const title = draft.trim();
    if (!title) return;
    const task = newTask(title);
    update((previous) => updateTask(previous, task));
    setDraft('');
    afterSave?.();
    toast('In deiner Inbox gespeichert.');
  }
  return <Card>
    <Field label="Was möchtest du festhalten?" placeholder="Zum Beispiel Post öffnen" value={draft} onChangeText={setDraft}
      autoFocus={!!afterSave} maxLength={150} returnKeyType="done" onSubmitEditing={capture} />
    <Button tone={afterSave ? 'primary' : 'secondary'} icon="plus" label="In die Inbox" onPress={capture} disabled={!draft.trim()} />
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
  hero: { padding: 17, gap: 16 },
  heroSupport: { marginTop: 6 },
  priorities: { gap: 4, paddingVertical: 8 },
  captureShortcut: { backgroundColor: colors.peach },
  calendarShortcut: { backgroundColor: colors.sky },
  noticeShortcut: { backgroundColor: colors.butter },
});
