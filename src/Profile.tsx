import { useState } from 'react';
import { Linking, Platform, Share, StyleSheet, View } from 'react-native';
import { useApp } from './context';
import { Goat } from './Goat';
import { rewardsTotal } from './model';
import { GoatPreferences } from './Preferences';
import { Button, Card, Chip, IconButton, LinkCard, Screen, Section, SymbolTile, Text, Toggle, colors, styles } from './ui';
import { dailyVerse, translation, verseLicense, verseSource, verses, type Verse } from './verses';

export function Profile() {
  const { data, today, changeSettings, open } = useApp();
  const settings = data.settings;
  const points = rewardsTotal(data);
  const todayVerse = dailyVerse(today);
  return <Screen title="Profil" right={<IconButton name="sliders" label="Einstellungen" onPress={() => open({ name: 'settings' })} />}>
    <Card tint="lavender" style={local.profileHero}>
      <Goat settings={settings} size={126} animate decorative />
      <Text variant="hero" style={local.center}>{settings.goatName}</Text>
      <Text style={local.center} tone="lilacInk">Deine Begleitung für kleine Schritte.</Text>
    </Card>
    <Card tint="mint" style={styles.between}>
      <SymbolTile tint="mint" icon="award" />
      <View style={styles.flex}>
        <Text variant="label">{points === 1 ? '1 Schrittpunkt' : `${points} Schrittpunkte`}</Text>
        <Text variant="small" tone="mintInk">Fürs Anfangen, Neuplanen und Wiederkommen.</Text>
      </View>
    </Card>
    <Section title="Ziegli gestalten">
      <Card><GoatPreferences settings={settings} change={changeSettings} /></Card>
    </Section>
    <Section title="Bibelverse">
      <Card><Toggle label="Bibelverse anzeigen" value={settings.faith} onChange={(faith) => changeSettings({ faith })}
        hint="Mit einem Vers des Tages und Versen nach Gefühl." /></Card>
      {settings.faith && <>
        <VerseCard verse={todayVerse} title="Vers des Tages" />
        <LinkCard title="I need a verse" icon="book-open" onPress={() => open({ name: 'verses' })} />
      </>}
    </Section>
    <LinkCard title="Einstellungen und Datenschutz" icon="sliders" onPress={() => open({ name: 'settings' })} />
  </Screen>;
}

export function VersesScreen() {
  const { data, today } = useApp();
  const [selected, setSelected] = useState<Verse['category'] | null>(null);
  if (!data.settings.faith) return <Screen title="Bibelverse"><Text>Du kannst Bibelverse im Profil einschalten.</Text></Screen>;
  const selectedVerse = verses.find((verse) => verse.category === selected);
  const saved = verses.filter((verse) => data.savedVerses.includes(verse.id));

  return <Screen title="I need a verse" subtitle="Welches Gefühl ist gerade da?">
    <View style={styles.wrap}>{verses.map((verse) => <Chip key={verse.id} label={verse.category} selected={selected === verse.category}
      onPress={() => setSelected(selected === verse.category ? null : verse.category)} />)}</View>
    <VerseCard verse={selectedVerse ?? dailyVerse(today)} title={selected ?? 'Vers des Tages'} />
    {!!saved.length && <Section title="Gespeicherte Verse">
      {saved.map((verse) => <LinkCard key={verse.id} icon="bookmark" title={verse.ref} detail={verse.category}
        onPress={() => setSelected(verse.category)} />)}
    </Section>}
    <Button tone="quiet" label="Quelle und Nutzungsrechte" icon="external-link" onPress={() => void Linking.openURL(verseLicense).catch(() => {})} />
  </Screen>;
}

function VerseCard({ verse, title }: { verse: Verse; title: string }) {
  const { data, update, toast } = useApp();
  const saved = data.savedVerses.includes(verse.id);
  async function share() {
    const message = `${verse.text}\n${verse.ref} · ${translation}\n${verseSource(verse)}`;
    try {
      if (Platform.OS !== 'web') await Share.share({ message });
      else if (navigator.share) await navigator.share({ text: message });
      else {
        await navigator.clipboard.writeText(message);
        toast('Vers kopiert.');
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) toast('Der Vers konnte gerade nicht geteilt werden.');
    }
  }

  return <Card tint="lightPurple">
    <Text variant="caption" tone="purple">{title.toUpperCase()}</Text>
    <Text variant="section">«{verse.text}»</Text>
    <Text variant="small" tone="purple">{verse.ref} · {translation}</Text>
    <Text>{verse.context}</Text>
    <Text tone="muted">{verse.question}</Text>
    <View style={styles.wrap}>
      <Button tone="secondary" icon={saved ? 'check' : 'bookmark'} label={saved ? 'Gespeichert' : 'Merken'}
        accessibilityLabel={saved ? 'Vers aus Merkliste entfernen' : 'Vers merken'} onPress={() => {
          update((previous) => ({ ...previous, savedVerses: saved
            ? previous.savedVerses.filter((id) => id !== verse.id) : [...previous.savedVerses, verse.id] }));
        }} />
      <Button tone="secondary" icon="share" label="Teilen" onPress={() => void share()} />
      <Button tone="quiet" icon="external-link" label="Kapitel lesen" onPress={() => void Linking.openURL(verseSource(verse)).catch(() => {
        toast('Die Quelle konnte gerade nicht geöffnet werden.');
      })} />
    </View>
  </Card>;
}

const local = StyleSheet.create({
  profileHero: { alignItems: 'center', padding: 22, gap: 9, borderColor: colors.lavender },
  center: { textAlign: 'center' },
});
