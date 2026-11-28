import { useState } from 'react';
import { View } from 'react-native';
import { useApp } from './context';
import { InfoButton } from './Help';
import { TimePicker } from './TimePicker';
import { addDays, formatDay, id, moveRoutine, newRoutine, routineOn, routineProgress, setRoutine, toggleRoutineStep,
  validTime, whenLabel, type Day, type Routine } from './model';
import { Button, Card, CheckRow, Days, Field, IconButton, LinkCard, Message, Progress, Screen, Section, SymbolTile,
  Text, Toggle, colors, confirmAction, styles } from './ui';

export function Routines() {
  const { data, today, open } = useApp();
  return <Screen title="Routinen" subtitle="Öffne eine Routine, um ihre Schritte abzuhaken." right={<InfoButton topic="routines" />}>
    <Button label="Routine erstellen" icon="plus" onPress={() => open({ name: 'routineEdit' })} />
    {data.routines.length > 0 ? data.routines.map((routine) => {
      const log = routine.log[today];
      const status = routineStatus(routine, today);
      const detail = log?.movedTo ? `Auf ${whenLabel(log.movedTo, today).toLowerCase()} verschoben` : status.label;
      return <LinkCard key={routine.id} icon={status.icon} tint={status.tint} title={routine.title}
        detail={[detail, routine.time, 'progress' in status ? status.progress : null].filter(Boolean).join(' · ')}
        onPress={() => open({ name: 'routine', id: routine.id })} />;
    }) : <Card tint="mint"><Text>Beginne mit einem Ablauf, den du im Alltag öfter brauchst.</Text></Card>}
  </Screen>;
}

export function routineStatus(routine: Routine, day: Day) {
  const log = routine.log[day];
  const progress = routineProgress(routine, day);
  if (log?.status === 'skipped') return { label: 'Ausgelassen', icon: 'minus-circle', tint: 'lavender' } as const;
  if (log?.status === 'moved') return { label: 'Verschoben', icon: 'arrow-right', tint: 'sky' } as const;
  if (!routineOn(routine, day)) return { label: 'Nicht geplant', icon: 'calendar', tint: 'lavender' } as const;
  if (routine.steps.length && progress === routine.steps.length) return { label: 'Erledigt', icon: 'check-circle', tint: 'mint' } as const;
  return { label: progress ? 'Angefangen' : 'Offen', icon: 'circle', tint: progress ? 'butter' : 'rose',
    progress: `${progress} von ${routine.steps.length} Schritten` } as const;
}

export function RoutineDetails({ routineId, date }: { routineId: string; date?: Day }) {
  const { data, today, update, open, toast } = useApp();
  const day = date ?? today;
  const readOnly = day !== today;
  const routine = data.routines.find((item) => item.id === routineId);
  if (!routine) return <Screen title="Routine"><Message>Diese Routine ist nicht mehr vorhanden.</Message></Screen>;
  const { checked = [], status, movedTo } = routine.log[day] ?? {};
  const planned = routineOn(routine, day);
  const progress = routineProgress(routine, day);
  const tomorrow = addDays(today, 1);
  const title = !planned ? 'Heute einplanen' : status ? 'Heute fortsetzen' : null;
  const nextStep = routine.steps.find((step) => !checked.includes(step.id));
  function todayAgain() {
    if (!routine) return;
    const extraDays = planned ? routine.extraDays : [...routine.extraDays, today];
    const restoreExtraDays = status === 'moved' && movedTo
      && !Object.entries(routine.log).some(([day, log]) => day !== today && log.movedTo === movedTo)
      ? extraDays.filter((day) => day !== movedTo) : extraDays;
    update((previous) => setRoutine(previous, {
      ...routine, extraDays: restoreExtraDays,
      log: { ...routine.log, [today]: { checked } },
    }));
  }

  return <Screen title={routine.title} subtitle={readOnly ? formatDay(day, { weekday: 'long', day: 'numeric', month: 'long' }) : undefined}
    right={<IconButton name="edit-3" label="Routine bearbeiten"
    onPress={() => open({ name: 'routineEdit', id: routine.id })} />}>
    <Card tint="mint">
      <View style={styles.between}>
        <SymbolTile icon="repeat" tint="mint" />
        <View style={styles.flex}>
          <Text variant="label">{status === 'skipped' ? (readOnly ? 'Ausgelassen' : 'Heute ausgelassen') : status === 'moved'
            ? `Auf ${whenLabel(movedTo!, today).toLowerCase()} verschoben`
            : planned ? `${progress} von ${routine.steps.length} Schritten` : 'Heute frei'}</Text>
          {routine.time && <Text variant="small" tone="mintInk">{routine.time} Uhr</Text>}
        </View>
      </View>
      <Progress value={progress / routine.steps.length} label="Schritte abgeschlossen" color={colors.mintInk} track={colors.paper} />
      {readOnly && <Text variant="small">Hier siehst du die Checkliste für den gewählten Tag. Abhaken kannst du die Schritte am betreffenden Tag.</Text>}
      {!readOnly && title && <Button label={title} onPress={todayAgain} />}
      {!readOnly && !title && nextStep && <Button label="Nächsten Schritt abhaken" icon="check" onPress={() => {
        update((previous) => toggleRoutineStep(previous, routine, today, nextStep.id));
        toast('Ein kleiner Schritt geschafft.');
      }} />}
      {!readOnly && !title && !nextStep && <Text>Für heute geschafft.</Text>}
    </Card>
    <Section title="Checkliste">
      <Card>
        {routine.steps.map((step) => title || readOnly
          ? <Text key={step.id} variant="label">{checked.includes(step.id) ? `Erledigt · ${step.title}` : step.title}</Text>
          : <CheckRow key={step.id} label={step.title} checked={checked.includes(step.id)}
            onPress={() => {
              update((previous) => toggleRoutineStep(previous, routine, today, step.id));
              if (!checked.includes(step.id)) toast('Ein kleiner Schritt geschafft.');
            }} />)}
      </Card>
    </Section>
    {!readOnly && planned && !status && <View style={styles.wrap}>
      <Button tone="secondary" label="Auf morgen" icon="arrow-right" onPress={() => {
        update((previous) => moveRoutine(previous, routine, today, tomorrow));
        toast('Gut neu geplant.');
      }} />
      <Button tone="secondary" label="Heute auslassen" onPress={() => {
        update((previous) => setRoutine(previous, { ...routine, log: { ...routine.log, [today]: { checked, status: 'skipped' } } }));
        toast('Du kannst jederzeit wieder einsteigen.');
      }} />
    </View>}
  </Screen>;
}

export function RoutineEditor({ routineId }: { routineId?: string }) {
  const { data, update, back, open, toast } = useApp();
  const existing = data.routines.find((item) => item.id === routineId);
  const [draft, setDraft] = useState(() => existing ?? newRoutine('', [], data.settings.workdays));
  const [stepTitle, setStepTitle] = useState('');
  const [message, setMessage] = useState('');
  const patch = (change: Partial<Routine>) => setDraft((current) => ({ ...current, ...change }));

  function addStep() {
    if (!stepTitle.trim() || draft.steps.length >= 15) return;
    patch({ steps: [...draft.steps, { id: id(), title: stepTitle.trim() }] });
    setStepTitle('');
  }

  function save() {
    const title = draft.title.trim();
    const steps = draft.steps.map((step) => ({ ...step, title: step.title.trim() })).filter((step) => step.title);
    if (!title || !steps.length || !draft.days.length) {
      setMessage('Wähle einen Namen, mindestens einen Schritt und einen Wochentag.');
      return;
    }
    if (draft.time && !validTime(draft.time)) {
      setMessage('Tippe die Uhrzeit im Format HH:MM ein, zum Beispiel 08:30.');
      return;
    }
    update((previous) => setRoutine(previous, { ...draft, title, steps, time: draft.time || null }));
    back();
    if (!existing) open({ name: 'routine', id: draft.id });
    toast('Routine gespeichert.');
  }

  return <Screen title={existing ? 'Routine bearbeiten' : 'Neue Routine'}>
    <Card>
      <Field label="Name" value={draft.title} onChangeText={(title) => patch({ title })} maxLength={100} placeholder="Zum Beispiel Feierabend" />
      <View style={styles.section}><Text variant="label">Wochentage</Text><Days value={draft.days} onChange={(days) => patch({ days })} /></View>
        <TimePicker label="Uhrzeit" optional value={draft.time} onChange={(time) => patch({ time: time || null })} />
      {!!draft.time && <Toggle label="Lokal erinnern" value={draft.remind} onChange={(remind) => patch({ remind })} />}
    </Card>
    <Section title="Schritte">
      <Card>
        {draft.steps.map((step, index) => <View key={step.id} style={styles.between}>
          <View style={styles.flex}>
            <Field label={`Schritt ${index + 1}`} value={step.title} maxLength={100}
              onChangeText={(title) => patch({ steps: draft.steps.map((item) => item.id === step.id ? { ...item, title } : item) })} />
          </View>
          <IconButton name="x" label={`Schritt ${index + 1} entfernen`}
            onPress={() => patch({ steps: draft.steps.filter((item) => item.id !== step.id) })} />
        </View>)}
        {draft.steps.length < 15 && <>
          <Field label="Schritt hinzufügen" value={stepTitle} onChangeText={setStepTitle} maxLength={100}
            placeholder="Zum Beispiel Tasche abstellen" returnKeyType="done" onSubmitEditing={addStep} />
          <Button tone="secondary" icon="plus" label="Schritt hinzufügen" onPress={addStep} disabled={!stepTitle.trim()} />
        </>}
      </Card>
    </Section>
    {!!message && <Message>{message}</Message>}
    <Button label="Routine speichern" icon="check" onPress={save} />
    {existing && <Button tone="quiet" icon="trash-2" label="Routine löschen" onPress={() => confirmAction(
      'Routine löschen?', existing.title, 'Löschen', () => {
        update((previous) => ({ ...previous, routines: previous.routines.filter((routine) => routine.id !== routineId) }));
        back();
      },
    )} />}
  </Screen>;
}
