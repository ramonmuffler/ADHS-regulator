import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { focusSubject } from './activity';
import { useApp } from './context';
import { InfoButton } from './Help';
import { dayOf, formatDay, id, type JournalBlock } from './model';
import { TaskRow } from './Tasks';
import { Button, Card, Field, LinkCard, Message, Screen, Section, Text, confirmAction, styles } from './ui';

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
  return <Screen title="Gedankenbeet" right={<InfoButton topic="focus" />}>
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
  const [height, setHeight] = useState(52);
  if (!thought) return <Screen title="Gedanke"><Message>Dieser Gedanke ist nicht mehr vorhanden.</Message></Screen>;
  const blocks = thought.blocks ?? (thought.note?.trim() ? [{ id: 'original', createdAt: null, text: thought.note }] : []);
  const visibleBlocks = draft && !blocks.some((block) => block.id === draft.id) ? [...blocks, draft] : blocks;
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
    setHeight(52);
    setDraft(draft?.id === block.id ? null : block);
  }

  const editor = draft && <Card tint="butter">
    <View>
    <View pointerEvents="none" aria-hidden style={local.measure}>
      <Text style={local.measureText} onLayout={(event) => {
        const measured = Math.max(52, Math.ceil(event.nativeEvent.layout.height + 24));
        setHeight((previous) => previous === measured ? previous : measured);
      }}>{draft.text + '\u200b'}</Text>
    </View>
    <Field label="Meine Notiz" multiline scrollEnabled={false} maxLength={10000} value={draft.text} style={{ height, minHeight: 52 }}
      onChangeText={(text) => {
        const next = { ...draft, text, createdAt: draft.createdAt ?? (draft.id === 'original' ? null : Date.now()) };
        setDraft(next);
        save(next);
      }} placeholder="Was möchtest du festhalten?" />
    </View>
    <Button label="Notiz schliessen" tone="secondary" icon="chevron-up" onPress={() => setDraft(null)} />
  </Card>;

  return <Screen title={thought.title} subtitle={thought.focusedOn ? `Zuletzt nachgedacht am ${formatDay(thought.focusedOn)}` : 'Journal'}>
    <View style={styles.wrap}>
      {!inFocus && <Button label="2 Minuten nachdenken" icon="play" onPress={() => startFocus({ kind: 'thought', id: thoughtId })} />}
      <Button label="Aufgabe daraus erstellen" icon="link" tone="secondary" onPress={() => open({ name: 'task', thoughtId })} />
    </View>
    <Section title="Notizblöcke">
      {[...visibleBlocks].reverse().map((block) => <View key={block.id} style={styles.section}>
        <LinkCard icon={draft?.id === block.id ? 'chevron-up' : 'chevron-down'}
          title={block.createdAt ? formatDay(dayOf(new Date(block.createdAt)), { day: 'numeric', month: 'long', year: 'numeric' }) : draft?.id === block.id && !block.text ? 'Neue Notiz' : 'Erste Notiz'}
          detail={draft?.id === block.id ? 'Zuklappen' : 'Aufklappen'} onPress={() => edit(block)} tint="butter" />
        {draft?.id === block.id && editor}
      </View>)}
      <Button label="Notizblock hinzufügen" icon="plus" tone="secondary" onPress={() => {
        setHeight(52); setDraft({ id: id(), createdAt: Date.now(), text: '' });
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


const local = StyleSheet.create({
  measure: { position: 'absolute', left: 14, right: 14, top: 0, opacity: 0 },
  measureText: { flexWrap: 'wrap' },
});
