import { useState } from 'react';
import { Linking, Platform, Share, StyleSheet, View } from 'react-native';
import { useApp } from './context';
import { GoatSpeech } from './Garden';
import { Goat } from './Goat';
import { rewardsTotal } from './model';
import { Button, Card, Chip, IconButton, LinkCard, Screen, Section, SymbolTile, Text, Toggle, colors, styles } from './ui';
import { dailyVerse, nextFeelingVerse, translation, verseCategories, verseLicense, verseSource, youVersionChapter, verses, type Verse, type VerseCategory } from './verses';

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
    <LinkCard title="Ziegli gross ansehen" detail="Wiese öffnen und Karotten füttern" icon="maximize-2" tint="peach"
      onPress={() => open({ name: 'meadow' })} />
    <Card tint="sky"><Toggle label="Bibelverse anzeigen" value={settings.faith} onChange={(faith) => changeSettings({ faith })}
      hint="Zeigt einen Vers auf Heute und öffnet die Auswahl nach Gefühl." /></Card>
    <Card tint="mint" style={styles.between}>
      <SymbolTile tint="mint" icon="award" />
      <View style={styles.flex}>
        <Text variant="label">{points === 1 ? '1 Schrittpunkt' : `${points} Schrittpunkte`}</Text>
        <Text variant="small" tone="mintInk">Fürs Anfangen, Neuplanen und Wiederkommen.</Text>
      </View>
    </Card>
    <LinkCard title="Ziegli gestalten" detail="Kleidung, Fell, Farben und Accessoires" icon="edit-3" tint="rose"
      onPress={() => open({ name: 'customize' })} />
    {settings.faith && <Section title="Bibelverse">
        <VerseCard verse={todayVerse} title="Vers des Tages" />
        <LinkCard title="I need a verse" detail="Verse nach Gefühl" icon="book-open" onPress={() => open({ name: 'verses' })} />
    </Section>}
    <LinkCard title="Einstellungen und Datenschutz" icon="sliders" onPress={() => open({ name: 'settings' })} />
  </Screen>;
}

export function VersesScreen() {
  const { data, today, update } = useApp();
  const [selected, setSelected] = useState<Verse | null>(null);
  if (!data.settings.faith) return <Screen title="Bibelverse"><Text>Du kannst Bibelverse im Profil einschalten.</Text></Screen>;
  const visible = selected ?? dailyVerse(today);
  const saved = verses.filter((verse) => data.savedVerses.includes(verse.id));

  function pick(category: VerseCategory) {
    const verse = nextFeelingVerse(category, data.verseHistory[category], visible.id);
    setSelected(verse);
    update((previous) => ({ ...previous, verseHistory: { ...previous.verseHistory, [category]: verse.id } }));
  }

  return <Screen title="I need a verse" subtitle="Wähle ein Gefühl. Tippe noch einmal darauf, um einen anderen Vers zu lesen.">
    <View style={styles.wrap}>{verseCategories.map((category) => <Chip key={category} label={category}
      selected={selected?.category === category} onPress={() => pick(category)} />)}</View>
    <VerseCard verse={visible} title={selected?.category ?? 'Vers des Tages'} />
    {selected && <Button tone="secondary" icon="shuffle" label="Anderen Vers zeigen" onPress={() => pick(selected.category)} />}
    {!!saved.length && <Section title="Gespeicherte Verse">
      {saved.map((verse) => <LinkCard key={verse.id} icon="bookmark" title={verse.ref} detail={verse.category}
        onPress={() => setSelected(verse)} />)}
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
    <GoatSpeech settings={data.settings} verse={verse} title={title} />
    <Text>{verse.context}</Text>
    <Text tone="muted">{verse.question}</Text>
    <View style={styles.wrap}>
      <Button tone="secondary" icon={saved ? 'check' : 'bookmark'} label={saved ? 'Gespeichert' : 'Merken'}
        accessibilityLabel={saved ? 'Vers aus Merkliste entfernen' : 'Vers merken'} onPress={() => {
          update((previous) => ({ ...previous, savedVerses: saved
            ? previous.savedVerses.filter((id) => id !== verse.id) : [...previous.savedVerses, verse.id] }));
        }} />
      <Button tone="secondary" icon="share" label="Teilen" onPress={() => void share()} />
      <Button tone="quiet" icon="external-link" label="Kapitel lesen" onPress={() => void Linking.openURL(youVersionChapter(verse)).catch(() => {
        toast('Die Quelle konnte gerade nicht geöffnet werden.');
      })} />
    </View>
  </Card>;
}

const local = StyleSheet.create({
  profileHero: { alignItems: 'center', padding: 22, gap: 9, borderColor: colors.lavender },
  center: { textAlign: 'center' },
});
