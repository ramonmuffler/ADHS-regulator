import { useState } from 'react';
import { View } from 'react-native';
import { focusSubject } from './activity';
import { useApp } from './context';
import { InfoButton } from './Help';
import { dayOf, formatDay, id, type JournalBlock } from './model';
import { TaskRow } from './Tasks';
import { Button, Card, Field, LinkCard, Message, Screen, Section, confirmAction, styles } from './ui';

export function JournalScreen() {
  const { data, open, update } = useApp();
  const [title, setTitle] = useState('');
  function add() {
    if (!title.trim()) return;
    const entry = { id: id(), title: title.trim() };
    update((state) => ({ ...state, parking: [entry, ...state.parking] }));
    setTitle('');
    open({ name: 'thought', id: entry.id });
  }
  return <Screen title="Gedankenjournal" right={<InfoButton topic="focus" />}>
    <Card tint="lavender">
      <Field label="Neuer Gedanke" value={title} onChangeText={setTitle} onSubmitEditing={add} maxLength={200} />
      <Button label="Gedanken festhalten" icon="plus" disabled={!title.trim()} onPress={add} />
    </Card>
    {data.parking.map((entry) => <LinkCard key={entry.id} title={entry.title} tint="lavender" icon="book-open"
      detail={entry.focusedOn ? `Zuletzt nachgedacht am ${formatDay(entry.focusedOn)}` : 'Für später'}
      onPress={() => open({ name: 'thought', id: entry.id })} />)}
    {!data.parking.length && <Message>Hier ist Platz für Ideen und Dinge, über die du später nachdenken möchtest.</Message>}
  </Screen>;
}

export function ThoughtScreen({ thoughtId }: { thoughtId: string }) {
  const { data, update, toast, back, startFocus, open } = useApp();
  const thought = data.parking.find((entry) => entry.id === thoughtId);
  const [draft, setDraft] = useState<JournalBlock | null>(() => thought?.blocks?.length || thought?.note?.trim()
    ? null : { id: id(), createdAt: null, text: '' });
  const [height, setHeight] = useState(104);
  if (!thought) return <Screen title="Gedanke"><Message>Dieser Gedanke ist nicht mehr vorhanden.</Message></Screen>;
  const blocks = thought.blocks ?? (thought.note?.trim() ? [{ id: 'original', createdAt: null, text: thought.note }] : []);
  const tasks = data.tasks.filter((task) => task.thoughtId === thoughtId);
  const active = data.focus && !data.focus.finished ? focusSubject(data.focus) : null;
  const inFocus = active?.kind === 'thought' && active.id === thoughtId;

  function save(block: JournalBlock) {
    if (!block.text.trim() && !blocks.some((item) => item.id === block.id)) return;
    const entry = { ...block, createdAt: block.createdAt ?? (block.id === 'original' ? null : Date.now()) };
    const next = blocks.some((item) => item.id === block.id)
      ? blocks.map((item) => item.id === block.id ? entry : item) : [...blocks, entry];
    update((state) => ({ ...state, parking: state.parking.map((item) => item.id === thoughtId ? { ...item, blocks: next } : item) }));
  }

  function edit(block: JournalBlock) {
    setHeight(104);
    setDraft(draft?.id === block.id ? null : block);
  }

  const editor = draft && <Card tint="butter">
    <Field label="Meine Notiz" multiline maxLength={10000} value={draft.text} style={{ height }}
      onContentSizeChange={(event) => setHeight(Math.max(104, Math.min(560, event.nativeEvent.contentSize.height + 18)))}
      onChangeText={(text) => {
        const next = { ...draft, text, createdAt: draft.createdAt ?? (draft.id === 'original' ? null : Date.now()) };
        setDraft(next);
        save(next);
      }} placeholder="Was möchtest du festhalten?" />
    <Button label="Notiz schliessen" tone="secondary" icon="chevron-up" onPress={() => setDraft(null)} />
  </Card>;

  return <Screen title={thought.title} subtitle={thought.focusedOn ? `Zuletzt nachgedacht am ${formatDay(thought.focusedOn)}` : 'Gedankenjournal'}>
    <View style={styles.wrap}>
      {!inFocus && <Button label="2 Minuten nachdenken" icon="play" onPress={() => startFocus({ kind: 'thought', id: thoughtId })} />}
      <Button label="Aufgabe daraus erstellen" icon="link" tone="secondary" onPress={() => open({ name: 'task', thoughtId })} />
    </View>
    <Section title="Notizblöcke">
      {[...blocks].reverse().map((block) => <View key={block.id} style={styles.section}>
        <LinkCard icon={draft?.id === block.id ? 'chevron-up' : 'chevron-down'}
          title={block.createdAt ? formatDay(dayOf(new Date(block.createdAt)), { day: 'numeric', month: 'long', year: 'numeric' }) : 'Erste Notiz'}
          detail={draft?.id === block.id ? 'Zuklappen' : 'Aufklappen'} onPress={() => edit(block)} tint="butter" />
      </View>)}
      {editor}
      <Button label="Notizblock hinzufügen" icon="plus" tone="secondary" onPress={() => {
        setHeight(104); setDraft({ id: id(), createdAt: Date.now(), text: '' });
      }} />
    </Section>
    {!!tasks.length && <Section title="Verknüpfte Aufgaben">{tasks.map((task) => <TaskRow key={task.id} task={task} />)}</Section>}
    {!inFocus && <Button label="Gedanken löschen" tone="quiet" onPress={() => confirmAction(
      'Gedanken löschen?', 'Die Notizblöcke werden ebenfalls gelöscht. Deine Aufgaben bleiben erhalten.', 'Löschen', () => {
        update((state) => ({ ...state, parking: state.parking.filter((entry) => entry.id !== thoughtId),
          tasks: state.tasks.map((task) => task.thoughtId === thoughtId ? { ...task, thoughtId: undefined } : task) }));
        toast('Gedanke gelöscht.'); back();
      })} />}
  </Screen>;
}
