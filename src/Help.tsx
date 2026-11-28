import { View } from 'react-native';
import { useApp } from './context';
import { Button, Card, IconButton, Screen, Section, Text, styles } from './ui';

export const helpTopics = {
  today: { title: 'Heute und die Tagesblume', detail: 'Hake Aufgaben direkt in der Liste ab. Jede erledigte Aufgabe giesst deine Blume. Sind mindestens vier Aufgaben und alles Geplante für heute erledigt, pflanzt sich deine Blume auf der Wiese.' },
  tasks: { title: 'Aufgaben und Termine', detail: 'Tippe auf das Kästchen einer Aufgabe oder eines Termins, um den Eintrag abzuhaken. Unter Erledigt kannst du Einträge wieder öffnen. Über den Titel öffnest du Datum, Uhrzeit und weitere Details.' },
  calendar: { title: 'Kalender', detail: 'Wähle Tag oder Woche und blättere mit den Pfeilen. Im kleinen Monatskalender springst du zu einem Datum. Die Agenda zeigt dir auch erledigte Aufgaben und den Status jeder geplanten Routine.' },
  routines: { title: 'Routinen', detail: 'Der Status verrät dir, ob eine Routine offen, angefangen, erledigt oder für heute ausgelassen ist. Öffne die Routine, um ihre Schritte einzeln abzuhaken.' },
  focus: { title: 'Fokus und Gedanken', detail: 'Wähle eine Aufgabe, eine Routine, einen geparkten Gedanken oder freien Fokus. Für jeweils fünf Minuten aktiven Fokus bekommst du ein Rüeblibündel. Bei Gedanken kannst du Notizen speichern. Sobald du den Fokus beendest, findest du den Gedanken unter Nachgedacht.' },
  meadow: { title: 'Wiese und Rüebli', detail: 'Die kleinen Blumen erinnern an geschaffte Tage. Eine erledigte Aufgabe bringt eine Karotte, fünf Minuten Fokus ein ganzes Bündel. Tippe auf Füttern, um Ziegli etwas davon zu geben.' },
  customize: { title: 'Ziegli gestalten', detail: 'Ziegli bleibt über den Einstellungen sichtbar, während du Kleidung, Farbe und Accessoires ausprobierst. Deine Änderungen werden direkt gespeichert.' },
  notices: { title: 'Mitteilungen', detail: 'In der App siehst du deine gesammelten Blumen, Rüeblibündel und geschafften Fokuszeiten. Erinnerungen für Aufgaben, Termine, Routinen und den täglichen Check-in kannst du für dein Handy einschalten.' },
} as const;

export type HelpTopic = keyof typeof helpTopics;

export function InfoButton({ topic }: { topic: HelpTopic }) {
  const { open } = useApp();
  return <IconButton name="info" label={`Info zu ${helpTopics[topic].title}`} onPress={() => open({ name: 'help', topic })} />;
}

export function HelpScreen({ topic }: { topic: HelpTopic }) {
  const { open } = useApp();
  const current = helpTopics[topic];
  return <Screen title={current.title}>
    <Card tint="butter"><Text>{current.detail}</Text></Card>
    <Section title="Weitere Hilfe">
      <View style={styles.wrap}>
        {(Object.keys(helpTopics) as HelpTopic[]).filter((key) => key !== topic).map((key) =>
          <Button key={key} tone="secondary" label={helpTopics[key].title} onPress={() => open({ name: 'help', topic: key })} />)}
      </View>
    </Section>
  </Screen>;
}
