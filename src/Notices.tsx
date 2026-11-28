import { View } from 'react-native';
import { useApp } from './context';
import { InfoButton } from './Help';
import { Button, Card, Screen, Text, styles } from './ui';

export function NoticesScreen() {
  const { data, update, open } = useApp();
  const unread = data.notices.some((notice) => !notice.read);
  return <Screen title="Mitteilungen" right={<InfoButton topic="notices" />}>
    {unread && <Button tone="secondary" label="Alle als gelesen markieren" icon="check" onPress={() =>
      update((previous) => ({ ...previous, notices: previous.notices.map((notice) => ({ ...notice, read: true })) }))} />}
    {!data.notices.length && <Card tint="sky"><Text>Hier erscheinen deine Blumen, Rüeblibündel und geschafften Fokuszeiten.</Text></Card>}
    {data.notices.map((notice) => <Card key={notice.id} tint={notice.read ? 'paper' : 'butter'}>
      <View style={styles.between}>
        <Text variant="label" style={styles.flex}>{notice.title}</Text>
        {!notice.read && <Text variant="small" tone="roseInk">Neu</Text>}
      </View>
      <Text variant="small">{notice.detail}</Text>
      <Text variant="small" tone="muted">{new Intl.DateTimeFormat('de-CH', { dateStyle: 'medium', timeStyle: 'short' }).format(notice.at)}</Text>
    </Card>)}
    <Button label="Handy-Erinnerungen einstellen" icon="bell" onPress={() => open({ name: 'settings' })} />
  </Screen>;
}
