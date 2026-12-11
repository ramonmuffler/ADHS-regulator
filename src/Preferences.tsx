import { useState } from 'react';
import { View } from 'react-native';
import type { Settings } from './model';
import { supportGoals, validTime } from './model';
import { TimePicker } from './TimePicker';
import { Button, Chip, Days, Field, Message, Text, Toggle, styles } from './ui';

export const hurdles = ['Vergessen', 'Aufschieben', 'Zeit verlieren', 'Überforderung'];
export const rhythms = ['Schule / Studium', 'Arbeit', 'Flexibel'];

export function Choices<T extends string | number>({ options, value, onChange }: {
  options: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void;
}) {
  return <View style={styles.wrap}>{options.map((option) => <Chip key={option.value} label={option.label}
    selected={value === option.value} onPress={() => onChange(option.value)} />)}</View>;
}

export function TextChoices({ options, value, onChange }: { options: string[]; value: string; onChange: (value: string) => void }) {
  return <Choices options={options.map((item) => ({ value: item, label: item }))} value={value} onChange={onChange} />;
}

export function DifficultyChoices({ value, change }: { value: string[]; change: (value: string[]) => void }) {
  return <MultiChoices options={hurdles} value={value} onChange={change} />;
}

export function GoalChoices({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  return <MultiChoices options={supportGoals} value={value} onChange={onChange} />;
}

function MultiChoices({ options, value, onChange }: { options: string[]; value: string[]; onChange: (value: string[]) => void }) {
  return <View style={styles.wrap}>{options.map((item) => <Chip key={item} label={item} selected={value.includes(item)}
    onPress={() => onChange(value.includes(item) ? value.filter((entry) => entry !== item) : [...value, item])} />)}</View>;
}

type PrefProps = { settings: Settings; change: (patch: Partial<Settings>) => void };

export function DayPreferences({ settings, change }: PrefProps) {
  return <View style={styles.section}>
    <Text variant="label">Tagesrhythmus</Text>
    <TextChoices options={rhythms} value={settings.rhythm} onChange={(rhythm) => change({ rhythm })} />
    <Text variant="label">Typische Wochentage</Text>
    <Days value={settings.workdays} onChange={(workdays) => change({ workdays })} />
  </View>;
}

export function TimePair({ start, end, onChange }: { start: string; end: string; onChange: (start: string, end: string) => void }) {
  return <View style={styles.section}>
    <TimePicker label="Beginn" value={start} onChange={(value) => onChange(value, end)} />
    <TimePicker label="Ende" value={end} onChange={(value) => onChange(start, value)} />
  </View>;
}

export function SavedTimePair({ start, end, onSave }: { start: string; end: string; onSave: (start: string, end: string) => void }) {
  const [draft, setDraft] = useState({ start, end });
  const valid = validTime(draft.start) && validTime(draft.end) && draft.start !== draft.end;
  const changed = draft.start !== start || draft.end !== end;
  return <View style={styles.section}>
    <TimePair start={draft.start} end={draft.end} onChange={(start, end) => setDraft({ start, end })} />
    {changed && !valid && <Message>Gib zwei verschiedene Zeiten im Format HH:MM ein.</Message>}
    {changed && <Button tone="secondary" label="Zeiten übernehmen" disabled={!valid} onPress={() => onSave(draft.start, draft.end)} />}
  </View>;
}

export function DisplayPreferences({ settings, change }: PrefProps) {
  return <View style={styles.section}>
    <Text variant="label">Schriftgrösse in der App</Text>
    <Choices value={settings.font} onChange={(font) => change({ font })} options={[
      { value: 'normal', label: 'Standard' }, { value: 'large', label: 'Gross' }, { value: 'xl', label: 'Sehr gross' },
    ]} />
    <Toggle label="Mehr Kontrast" value={settings.contrast} onChange={(contrast) => change({ contrast })} />
    <Toggle label="Animationen reduzieren" value={settings.reduceMotion} onChange={(reduceMotion) => change({ reduceMotion })} />
  </View>;
}

export function ReminderPreferences({ settings, change }: PrefProps) {
  return <View style={styles.section}>
    <Text variant="label">Automatische Erinnerungen pro Tag</Text>
    <Choices options={[{ value: 1, label: 'Leise · 1' }, { value: 3, label: 'Normal · 3' }, { value: 5, label: 'Häufig · 5' }]}
      value={settings.maxReminders} onChange={(maxReminders) => change({ maxReminders })} />
    <Text variant="label">Vorlauf für Termine und Aufgaben</Text>
    <Choices options={[0, 5, 15, 30, 60].map((value) => ({ value, label: `${value} Min.` }))}
      value={settings.lead} onChange={(lead) => change({ lead })} />
    <Toggle label="Termine und Aufgaben" value={settings.taskReminders} onChange={(taskReminders) => change({ taskReminders })} />
    <Toggle label="Routinen" value={settings.routineReminders} onChange={(routineReminders) => change({ routineReminders })} />
  </View>;
}

export function GoatPreferences({ settings, change, compact = false }: PrefProps & { compact?: boolean }) {
  const [name, setName] = useState(settings.goatName);
  return <View style={styles.section}>
    <Field label="Name des Ziegli" value={name} maxLength={24} onChangeText={(value) => {
      setName(value);
      change({ goatName: value.trim() || 'Ziegli' });
    }} />
    <Text variant="label">Fell</Text>
    <Choices value={settings.fur} onChange={(fur) => change({ fur })} options={[
      { value: 'vanilla', label: 'Vanille' }, { value: 'caramel', label: 'Karamell' }, { value: 'grey', label: 'Silbergrau' }, { value: 'cocoa', label: 'Kakao' },
    ]} />
    {!compact && <>
    <Text variant="label">Kleidung</Text>
    <Choices value={settings.outfit} onChange={(outfit) => change({ outfit })} options={[
      { value: 'none', label: 'Ohne Kleidung' }, { value: 'scarf', label: 'Schal' }, { value: 'bow', label: 'Schleife' },
      { value: 'bandana', label: 'Halstuch' }, { value: 'sweater', label: 'Pulli' },
      { value: 'dungarees', label: 'Latzhose' }, { value: 'raincoat', label: 'Regenjacke' },
      { value: 'floral', label: 'Blumenkleid' }, { value: 'cape', label: 'Sternencape' },
      { value: 'pirate', label: 'Matrosenhemd' }, { value: 'cardigan', label: 'Strickjacke' },
      { value: 'gardenApron', label: 'Gartenschürze' }, { value: 'vest', label: 'Wiesenweste' },
    ]} />
    <Text variant="label">Accessoire</Text>
    <Choices value={settings.accessory} onChange={(accessory) => change({ accessory })} options={[
      { value: 'none', label: 'Ohne Accessoire' }, { value: 'flower', label: 'Blume am Ohr' },
      { value: 'crown', label: 'Blumenkranz' }, { value: 'glasses', label: 'Runde Brille' }, { value: 'beret', label: 'Béret' }, { value: 'butterfly', label: 'Schmetterling am Ohr' },
    ]} />
    <Text variant="label">Ausdruck</Text>
    <Choices value={settings.goatExpression ?? 'bright'} onChange={(goatExpression) => change({ goatExpression })} options={[
      { value: 'bright', label: 'Wach und neugierig' }, { value: 'sleepy', label: 'Verträumt' },
    ]} />
    <Toggle label="Sommersprossen" value={settings.goatFreckles !== false}
      onChange={(goatFreckles) => change({ goatFreckles })} />
    <Text variant="label">Farbe für Kleidung und Accessoire</Text>
    <Choices value={settings.accent} onChange={(accent) => change({ accent })} options={[
      { value: 'violet', label: 'Violett' }, { value: 'raspberry', label: 'Himbeere' },
      { value: 'fern', label: 'Farn' }, { value: 'sunshine', label: 'Sonnengelb' }, { value: 'blue', label: 'Kornblumenblau' },
    ]} />
    <Text variant="label">Hintergrund</Text>
    <Choices value={settings.backdrop} onChange={(backdrop) => change({ backdrop })} options={[
      { value: 'lavender', label: 'Lavendel' }, { value: 'mint', label: 'Minze' }, { value: 'peach', label: 'Pfirsich' },
      { value: 'sky', label: 'Himmelblau' }, { value: 'butter', label: 'Buttergelb' }, { value: 'rose', label: 'Rosenrosa' },
    ]} />
    </>}
  </View>;
}
