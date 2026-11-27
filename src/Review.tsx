import { useState } from 'react';
import { View } from 'react-native';
import { useApp } from './context';
import { addDays, award, priorities, rescheduleTask } from './model';
import { Button, Card, Chip, Field, Screen, Section, Text, styles } from './ui';

const feelings = ['Ruhig', 'Müde', 'Viel los', 'Zufrieden'];

export function Review() {
  const { data, today, update, back, toast } = useApp();
  const existing = data.reflections.find((entry) => entry.day === today);
  const [feeling, setFeeling] = useState(existing?.feeling ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const openTasks = priorities(data, today).filter((task) => !task.done);
  const tomorrow = addDays(today, 1);

  function finish() {
    update((previous) => award({
      ...previous, reflections: [...previous.reflections.filter((entry) => entry.day !== today), { day: today, feeling, note: note.trim() }],
    }, `review:${today}`));
    back();
    toast('Der Tag ist abgeschlossen. Gönn dir eine Pause.');
  }

  return <Screen title="Tag abschliessen" subtitle="Was möchtest du aus dem Tag mitnehmen?">
    <Card tint="mint">
      <Text variant="label">Wie fühlt sich der Tag an? (optional)</Text>
      <View style={styles.wrap}>{feelings.map((item) => <Chip key={item} label={item} selected={feeling === item}
        onPress={() => setFeeling(feeling === item ? '' : item)} />)}</View>
      <Field label="Ein Moment, den du behalten möchtest" optional value={note} onChangeText={setNote}
        multiline maxLength={500} placeholder="Auch eine kleine Sache zählt." />
      <Text variant="small" tone="muted">Deine Antworten bleiben lokal gespeichert.</Text>
    </Card>
    {!!openTasks.length && <Section title="Was offen geblieben ist">
      {openTasks.map((task) => <Card key={task.id}>
        <Text variant="label">{task.title}</Text>
        <Button tone="secondary" label="Auf morgen verschieben" accessibilityLabel={`${task.title} auf morgen verschieben`}
          icon="arrow-right" onPress={() => {
            update((previous) => rescheduleTask(previous, task, tomorrow));
            toast('Gut neu geplant.');
          }} />
      </Card>)}
    </Section>}
    <Button icon="moon" label={existing ? 'Abschluss speichern' : 'Tag abschliessen'} onPress={finish} />
  </Screen>;
}
