import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useApp } from './context';
import { Goat } from './Goat';
import { award, dateAt, focusCandidate, formatDay, newTask, nextAppointment, priorities, remainingMs, routineOn,
  routineProgress, updateTask, whenLabel } from './model';
import { Button, Card, CheckRow, Field, IconButton, LinkCard, Progress, Screen, Section, SymbolTile,
  Text, colors, styles } from './ui';

export function Today() {
  const { data, today, now, update, open, selectTab, startFocus, welcome, dismissWelcome } = useApp();
  const { width, fontScale } = useWindowDimensions();
  const showGoat = width >= 350 && fontScale <= 1.25 && data.settings.font === 'normal';
  const picks = priorities(data, today);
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
  const focusText = step ?? emptyFocusCopy(data.settings.goal, data.settings.hurdles);
  const completedReview = data.reflections.some((item) => item.day === today);

  return <Screen>
    <View style={styles.between}>
      <View style={styles.flex}>
        <Text variant="caption" tone="purple">{formatDay(today, { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}</Text>
        <Text variant="title" accessibilityRole="header">Heute</Text>
        <Text variant="small" tone="muted">{rhythmLabel}</Text>
      </View>
      <View style={styles.row}>
        <IconButton name="plus" label="Schnell erfassen" onPress={() => open({ name: 'capture' })} />
        <IconButton name="sliders" label="Einstellungen" onPress={() => open({ name: 'settings' })} />
      </View>
    </View>

    {welcome && <Card tint="mint">
      <Text variant="section">Schön, dass du wieder da bist.</Text>
      <Text>Du kannst dort anfangen, wo es heute für dich passt.</Text>
      <Button tone="secondary" label="Mit heute starten" icon="arrow-right" onPress={dismissWelcome} />
    </Card>}

    <Card tint="dark" style={local.hero}>
      <View style={styles.between}>
        <View style={styles.flex}>
          <Text variant="hero" tone="paper">Ein kleiner Schritt reicht.</Text>
          <Text variant="small" tone="lavender" style={local.heroSupport}>{focusText}</Text>
        </View>
        {showGoat && <Goat settings={data.settings} size={92} decorative />}
      </View>
      <Button tone="light" icon="play" label={currentFocus
        ? remainingMs(currentFocus, now.getTime()) === 0 ? 'Fokus ansehen' : 'Zum Fokus'
        : '2 Minuten anfangen'}
        onPress={() => currentFocus ? selectTab('focus') : startFocus(candidate?.id ?? null)} />
    </Card>

    <Section title="Meine Prioritäten" action={picks.length > 0 && <Text variant="small" tone="muted">{picks.length} / 3</Text>}>
      {picks.length ? <Card style={local.priorities}>
        {picks.map((task) => <View key={task.id} style={styles.between}>
          <View style={styles.flex}><CheckRow label={task.title} checked={task.done}
            onPress={() => update((previous) => {
              const next = updateTask(previous, { ...task, done: !task.done });
              return task.done ? next : award(next, `done:${task.id}`);
            })} /></View>
          <IconButton name="chevron-right" label={`${task.title} bearbeiten`} onPress={() => open({ name: 'task', id: task.id })} />
        </View>)}
      </Card> : <LinkCard icon="star" title="Prioritäten auswählen" detail="Bis zu drei Aufgaben für heute."
        onPress={() => selectTab('tasks')} />}
    </Section>

    <Section title="Schnell erfassen">
      <CaptureForm />
    </Section>

    <Section title="Als Nächstes">
      {appointment ? <LinkCard tint="peach" icon="calendar" title={appointment.title}
        detail={`${whenLabel(appointment.due!, today)} · ${appointment.time}${departLabel ? `\n${departLabel}` : ''}`}
        onPress={() => open({ name: 'task', id: appointment.id })} /> :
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

    {data.settings.faith && <LinkCard icon="book-open" title="I need a verse" detail="Ein Vers für das, was dich gerade bewegt."
      onPress={() => open({ name: 'verses' })} />}
    <LinkCard icon="moon" title={completedReview ? 'Tagesabschluss ansehen' : 'Tag abschliessen'}
      detail="Ein kurzer Blick auf deinen Tag." onPress={() => open({ name: 'review' })} />
  </Screen>;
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

function emptyFocusCopy(goal: string, hurdles: string[]) {
  if (hurdles.includes('Überforderung')) return 'Nimm dir nur eine Sache vor.';
  if (hurdles.includes('Zeit verlieren') || goal === 'Zeit besser einschätzen') return 'Der Timer macht zwei Minuten sichtbar.';
  if (hurdles.includes('Vergessen') || goal === 'Ans Erinnern denken') return 'Halte erst einmal einen Gedanken in der Inbox fest.';
  return 'Womit möchtest du dich zwei Minuten beschäftigen?';
}

const local = StyleSheet.create({
  hero: { padding: 17, gap: 16 },
  heroSupport: { marginTop: 6 },
  priorities: { gap: 4, paddingVertical: 8 },
});
