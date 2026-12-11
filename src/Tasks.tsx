import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useApp } from './context';
import { InfoButton } from './Help';
import { addDays, award, id, newTask, rescheduleTask, toggleTaskDone, updateTask, validDay, validTime, whenLabel,
  type Task } from './model';
import { TimePicker } from './TimePicker';
import { Button, Card, Chip, CheckRow, Field, Icon, IconButton, LinkCard, Message, Screen, Section,
  Text, confirmAction, styles } from './ui';

type Filter = 'Offen' | 'Inbox' | 'Termine' | 'Erledigt';
const filters: Filter[] = ['Offen', 'Inbox', 'Termine', 'Erledigt'];

export function Tasks() {
  const { data, today, open, update, toast } = useApp();
  const [filter, setFilter] = useState<Filter>('Offen');
  const [draft, setDraft] = useState('');
  const shown = data.tasks.filter((task) => {
    if (filter === 'Termine') return task.kind === 'appointment' && !task.done;
    if (filter === 'Erledigt') return task.done;
    return task.kind === 'task' && !task.done && (filter === 'Offen' || (!task.due && task.priority !== today));
  }).sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'));
  const groups = filter === 'Offen' ? [
    { title: 'Für heute', items: shown.filter((task) => (task.priority === today || task.due === today) && task.skippedOn !== today) },
    { title: 'Neu planen', items: shown.filter((task) => task.due && task.due < today && task.priority !== today && task.skippedOn !== today) },
    { title: 'Geplant', items: shown.filter((task) => task.due && task.due > today && task.priority !== today && task.skippedOn !== today) },
    { title: 'Inbox', items: shown.filter((task) => !task.due && task.priority !== today && task.skippedOn !== today) },
    { title: 'Heute ausgelassen', items: shown.filter((task) => task.skippedOn === today) },
  ].filter((group) => group.items.length) : [{ title: filter, items: shown }];

  function capture() {
    if (!draft.trim()) return;
    const task = newTask(draft.trim());
    update((previous) => updateTask(previous, task));
    setDraft('');
    setFilter('Inbox');
    toast('In deiner Inbox gespeichert.');
  }

  return <Screen title="Aufgaben" subtitle="Hake Aufgaben und Termine direkt ab. Tippe auf den Titel, um Details zu bearbeiten." right={<InfoButton topic="tasks" />}>
    <Card>
      <Field label="Schneller Eintrag" value={draft} onChangeText={setDraft} maxLength={150} placeholder="Eine Aufgabe festhalten"
        returnKeyType="done" onSubmitEditing={capture} />
      <Button label="In die Inbox" icon="plus" onPress={capture} disabled={!draft.trim()} />
    </Card>
    <View style={styles.wrap}>{filters.map((item) => <Chip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />)}</View>
    {groups.map((group) => <Section key={group.title} title={group.title}>
      {group.items.map((task) => <TaskRow key={task.id} task={task} />)}
    </Section>)}
    {!shown.length && <Card tint="lightPurple"><Text tone="muted">
      {filter === 'Termine' ? 'Hier ist Platz für deine Termine.' : filter === 'Erledigt' ? 'Erledigte Einträge erscheinen hier.' : 'Hier wartet gerade keine Aufgabe.'}
    </Text></Card>}
    <View style={styles.wrap}>
      <Button tone="secondary" icon="edit-3" label="Aufgabe planen" onPress={() => open({ name: 'task' })} />
      <Button tone="secondary" icon="calendar" label="Termin eintragen" onPress={() => open({ name: 'task', kind: 'appointment' })} />
    </View>
  </Screen>;
}

export function TaskRow({ task, showDate = true, hint }: { task: Task; showDate?: boolean; hint?: string }) {
  const { today, open, update } = useApp();
  const appointment = task.kind === 'appointment';
  const details = [
    showDate && (task.due ? whenLabel(task.due, today) : 'Inbox'), task.time,
    appointment ? 'Termin' : 'Aufgabe',
    task.done ? 'Erledigt' : task.skippedOn === today ? 'Ausgelassen' : null,
    task.priority === today || task.due === today ? 'Für heute' : null,
    task.thoughtId ? 'Aus einem Gedanken' : null,
    task.steps.length ? `${task.steps.filter((step) => step.done).length}/${task.steps.length} Schritte` : null,
  ].filter(Boolean).join(' · ');
  return <Card tint={task.done ? 'mint' : appointment ? 'peach' : task.thoughtId ? 'lavender' : 'paper'} style={styles.between}>
    <IconButton name={task.done ? 'check-square' : 'square'} label={`${task.title} ${task.done ? 'wieder öffnen' : 'abhaken'}`}
      onPress={() => update((previous) => toggleTaskDone(previous, task.id))} />
    {!task.done && !appointment && task.due !== today && task.priority !== today &&
      <IconButton name="sun" label={`${task.title} heute einplanen`} onPress={() => {
        update((state) => {
          const current = state.tasks.find((entry) => entry.id === task.id);
          return current ? updateTask(state, { ...current, due: today, priority: null, skippedOn: null }) : state;
        });
      }} />}
    <Pressable accessibilityRole="button" accessibilityLabel={[task.title, details, hint, 'Details öffnen'].filter(Boolean).join(', ')}
      onPress={() => open({ name: 'task', id: task.id })} style={({ pressed }) => [styles.flex, styles.between, pressed && styles.pressed]}>
      <View style={styles.flex}><Text variant="label">{task.title}</Text><Text variant="small" tone="muted">{details}</Text>
        {hint && <Text variant="small" tone="muted">{hint}</Text>}</View>
      <Icon name="chevron-right" size={18} />
    </Pressable>
  </Card>;
}

export function TaskEditor({ taskId, kind = 'task', initialDate, thoughtId }: { taskId?: string; kind?: Task['kind']; initialDate?: string; thoughtId?: string }) {
  const { data, today, update, startFocus, toast, back, open } = useApp();
  const existing = data.tasks.find((task) => task.id === taskId);
  const source = data.parking.find((entry) => entry.id === (existing?.thoughtId ?? thoughtId));
  const [draft, setDraft] = useState(() => existing ?? { thoughtId, ...newTask(source?.title ?? '', kind), due: initialDate ?? null });
  const [stepTitle, setStepTitle] = useState('');
  const [message, setMessage] = useState('');
  const appointment = draft.kind === 'appointment';
  const tomorrow = addDays(today, 1);
  const patch = (change: Partial<Task>) => setDraft((current) => ({ ...current, ...change }));

  function ready() {
    if (!draft.title.trim()) {
      setMessage('Gib dem Eintrag zuerst einen Namen.');
      return null;
    }
    if ((draft.due && !validDay(draft.due)) || (appointment && !draft.due)) {
      setMessage('Bitte wähle ein Datum oder tippe es als JJJJ-MM-TT ein.');
      return null;
    }
    if ((draft.time && (!draft.due || !validTime(draft.time))) || (appointment && !draft.time)) {
      setMessage('Bitte gib eine Uhrzeit im Format HH:MM mit Datum ein.');
      return null;
    }
    setMessage('');
    const steps = draft.steps.map((step) => ({ ...step, title: step.title.trim() })).filter((step) => step.title);
    return { ...draft, title: draft.title.trim(), due: draft.due || null, time: draft.time || null, steps };
  }

  function save(start = false) {
    const task = ready();
    if (!task) return;
    update((previous) => updateTask(previous, task));
    if (start) startFocus(task.id);
    else { back(); toast('Gespeichert.'); }
  }

  function addStep() {
    if (!stepTitle.trim() || draft.steps.length >= 6) return;
    patch({ steps: [...draft.steps, { id: id(), title: stepTitle.trim(), done: false }] });
    setStepTitle('');
  }

  function move() {
    if (!existing) return;
    update((previous) => rescheduleTask(previous, existing, tomorrow));
    back();
    toast('Gut neu geplant. Morgen ist der Eintrag wieder da.');
  }

  function skip() {
    if (!existing) return;
    update((previous) => ({
      ...updateTask(previous, { ...existing, priority: null, skippedOn: today }),
      focus: previous.focus?.taskId === existing.id ? null : previous.focus,
    }));
    back();
    toast('Für heute ausgelassen.');
  }

  function check() {
    const task = ready();
    if (!task) return;
    const next = { ...task, done: !task.done };
    patch(next);
    update((previous) => {
      const updated = updateTask(previous, next);
      return next.done ? award(updated, `done:${next.id}`) : updated;
    });
    if (next.done) toast('Das zählt. Gut gemacht.');
  }

  function remove() {
    confirmAction('Eintrag löschen?', draft.title, 'Löschen', () => {
      update((previous) => ({ ...previous, tasks: previous.tasks.filter((task) => task.id !== taskId),
        focus: previous.focus?.taskId === taskId ? null : previous.focus }));
      back();
    });
  }

  return <Screen title={existing ? (appointment ? 'Termin' : 'Aufgabe') : (appointment ? 'Neuer Termin' : 'Neue Aufgabe')}
    subtitle={appointment ? 'Datum und Uhrzeit erscheinen im Kalender.' : 'Gib der Aufgabe ein Datum oder sammle sie zuerst in der Inbox.'}>
    <Card>
      <Field label={appointment ? 'Name des Termins' : 'Name der Aufgabe'} value={draft.title} maxLength={150}
        onChangeText={(title) => patch({ title })} placeholder={appointment ? 'Zum Beispiel Zahnarzt' : 'Zum Beispiel Wäsche sortieren'} />
      {existing && <CheckRow label="Erledigt" checked={draft.done} onPress={check} />}

    </Card>
    {source && existing && <LinkCard icon="book-open" tint="lavender" title={source.title} detail="Verknüpfter Gedanke"
      onPress={() => open({ name: 'thought', id: source.id })} />}
    {!appointment && existing && !draft.done && <Button tone="light" icon="play" label="2 Minuten anfangen" onPress={() => save(true)} />}
    {existing && !existing.done && <View style={styles.wrap}>
      {existing.due !== tomorrow && <Button tone="secondary" icon="arrow-right" label="Auf morgen" onPress={move} />}
      {existing.skippedOn !== today && <Button tone="secondary" label="Heute auslassen" onPress={skip} />}
    </View>}
    <Section title={appointment ? 'Datum und Uhrzeit' : 'Fälligkeit'}>
      <Card>
        <View style={styles.wrap}>
          <Chip label="Heute" selected={draft.due === today} onPress={() => patch({ due: today })} />
          <Chip label="Morgen" selected={draft.due === tomorrow} onPress={() => patch({ due: tomorrow })} />
          {!appointment && <Chip label="Ohne Datum" selected={!draft.due} onPress={() => patch({ due: null, time: null })} />}
        </View>
        <Field label="Datum (JJJJ-MM-TT)" value={draft.due ?? ''} onChangeText={(due) => patch({ due })} maxLength={10}
          autoCapitalize="none" autoCorrect={false} placeholder={today} />
        <TimePicker label="Uhrzeit" value={draft.time} onChange={(time) => patch({ time: time || null })} optional={!appointment} />
        {!!draft.time && <CheckRow label="Lokal erinnern" checked={draft.remind} onPress={() => patch({ remind: !draft.remind })} />}
        {((!!draft.time && draft.remind) || appointment) && <View style={styles.section}>
          <Text variant="label">{appointment ? 'Puffer zum Losgehen' : 'Vorlaufzeit'}</Text>
          <View style={styles.wrap}>
            {[null, 0, 5, 15, 30, 60].map((value) => <Chip key={value ?? 'default'}
              label={value === null ? 'Standard' : `${value} Min.`} selected={draft.lead === value} onPress={() => patch({ lead: value })} />)}
          </View>
        </View>}
      </Card>
    </Section>
    {!appointment && <Section title="Kleine Schritte">
      <Card>
        {draft.steps.length === 0 && <Message>Was wäre eine kleine, sichtbare Handlung?</Message>}
        {draft.steps.map((step, index) => <View key={step.id} style={styles.between}>
          <View style={styles.flex}><Field label={`Schritt ${index + 1}`} value={step.title} maxLength={100}
            onChangeText={(title) => patch({ steps: draft.steps.map((entry) => entry.id === step.id ? { ...entry, title } : entry) })} /></View>
          <IconButton name="x" label={`Schritt ${index + 1} entfernen`} onPress={() => patch({ steps: draft.steps.filter((entry) => entry.id !== step.id) })} />
        </View>)}
        {draft.steps.length < 6 && <>
          <Field label="Schritt hinzufügen" placeholder="Zum Beispiel den Laptop öffnen" value={stepTitle}
            onChangeText={setStepTitle} maxLength={100} returnKeyType="done" onSubmitEditing={addStep} />
          <Button tone="secondary" icon="plus" label="Schritt hinzufügen" onPress={addStep} disabled={!stepTitle.trim()} />
        </>}
      </Card>
    </Section>}
    {!!message && <Message>{message}</Message>}
    <Button label="Speichern" icon="check" onPress={() => save()} />
    {existing && <Button tone="quiet" icon="trash-2" label="Löschen" onPress={remove} />}
  </Screen>;
}
