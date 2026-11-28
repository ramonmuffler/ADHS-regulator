import { useState } from 'react';
import { View } from 'react-native';
import { useApp } from './context';
import { Goat } from './Goat';
import { newRoutine, newTask, templates, timeBefore, validTime, type Settings } from './model';
import { DayPreferences, DifficultyChoices, DisplayPreferences, GoatPreferences, GoalChoices, ReminderPreferences,
  TimePair } from './Preferences';
import { AppearanceProvider, Button, Card, CheckRow, Message, Progress, Screen, Text, Toggle, styles } from './ui';

const pages = [
  { title: 'Was soll leichter werden?', detail: 'Wähle so viele Hilfen aus, wie du magst.' },
  { title: 'Wie sieht dein Tag aus?', detail: 'Dein Rhythmus erscheint in der Tagesübersicht.' },
  { title: 'Was kommt dir in die Quere?', detail: 'Wähle, was dir bekannt vorkommt. Mehrere Antworten sind möglich.' },
  { title: 'Routinen für deinen Alltag', detail: 'Nimm eine Checkliste mit oder richte später deine eigene ein.' },
  { title: 'Deine Erinnerungen', detail: 'Du entscheidest, wann dich dein Handy erinnert.' },
  { title: 'Was liest sich gut?', detail: 'Passe die Darstellung an dich an.' },
  { title: 'Dein Ziegli', detail: 'Gestalte dein Ziegli. Hier kannst du auch die Bibelverse ein- oder ausschalten.' },
];

export function Onboarding({ first }: { first: boolean }) {
  const { data, today, update, enableReminders, selectTab, back } = useApp();
  const [page, setPage] = useState(0);
  const [settings, setSettings] = useState(data.settings);
  const [chosen, setChosen] = useState<string[]>([]);
  const [starter, setStarter] = useState(false);
  const change = (patch: Partial<Settings>) => setSettings((previous) => ({ ...previous, ...patch }));
  const starterTitle = settings.goals.includes('Routinen aufbauen') ? 'Eine Routine anschauen'
    : settings.goals.includes('Ans Erinnern denken') ? 'Einen Gedanken in die Inbox schreiben'
      : settings.goals.includes('Zeit besser einschätzen') ? 'Zwei Minuten mit Timer ausprobieren' : 'Eine kleine Aufgabe auswählen';
  const valid = validTime(settings.start) && validTime(settings.end) && settings.start !== settings.end
    && (!settings.quiet || (validTime(settings.quietStart) && validTime(settings.quietEnd) && settings.quietStart !== settings.quietEnd));

  function finish() {
    if (!valid) return;
    const routines = templates.filter((template) => chosen.includes(template.title)).map((template) => newRoutine(
      template.title, template.steps,
      template.title === 'Arbeitsstart' && settings.workdays.length ? settings.workdays : undefined,
      template.title === 'Morgenroutine' ? settings.start : template.title === 'Abendroutine' ? timeBefore(settings.end, 30) : template.time,
    ));
    const firstTask = { ...newTask(starterTitle), priority: today };
    update((previous) => ({
      ...previous, onboarded: true, settings: { ...settings, reminders: previous.settings.reminders },
      routines: [...previous.routines, ...routines.filter((routine) => !previous.routines.some((item) => item.title === routine.title))],
      tasks: first && starter ? [firstTask, ...previous.tasks] : previous.tasks,
    }));
    selectTab('today');
    if (settings.reminders !== data.settings.reminders) void enableReminders(settings.reminders);
  }

  function skip() {
    if (!first) { back(); return; }
    update((previous) => ({ ...previous, onboarded: true }));
    selectTab('today');
  }

  const summary = [
    settings.goals.length ? `${settings.goals.length} ${settings.goals.length === 1 ? 'Hilfe ausgewählt' : 'Hilfen ausgewählt'}.`
      : 'Du kannst auch ohne Auswahl weitergehen.',
    `${settings.rhythm} · ${settings.start}–${settings.end}`,
    settings.hurdles.length ? 'Heute zeigt dir dazu eine kleine Starthilfe.' : 'Du kannst die Fragen offenlassen.',
    chosen.length ? `${chosen.length} bearbeitbare Checkliste${chosen.length === 1 ? '' : 'n'} ausgewählt.` : 'Du kannst auch ohne Checkliste beginnen.',
    settings.reminders ? `Bis zu ${settings.maxReminders} automatische Erinnerungen täglich.` : 'Erinnerungen bleiben ausgeschaltet.',
    'So sieht die Schrift in deinen Aufgaben aus.',
    'Alles lässt sich später im Profil ändern.',
  ];

  return <AppearanceProvider value={settings}>
    <Screen key={page} title={pages[page].title} subtitle={pages[page].detail}>
      <View style={styles.section}>
        <Text variant="small" tone="muted">Schritt {page + 1} von {pages.length}</Text>
        <Progress value={(page + 1) / pages.length} label="Fortschritt der Einrichtung" />
      </View>
      <Card>
        {page === 0 && <GoalChoices value={settings.goals} onChange={(goals) => change({ goals })} />}
        {page === 1 && <>
          <DayPreferences settings={settings} change={change} />
          <TimePair start={settings.start} end={settings.end} onChange={(start, end) => change({ start, end })} />
        </>}
        {page === 2 && <DifficultyChoices value={settings.hurdles} change={(hurdles) => change({ hurdles })} />}
        {page === 3 && templates.map((template) => <CheckRow key={template.title} label={template.title}
          checked={chosen.includes(template.title)} onPress={() => setChosen((current) => current.includes(template.title)
            ? current.filter((item) => item !== template.title) : [...current, template.title])} />)}
        {page === 4 && <>
          <Toggle label="Erinnerungen einschalten" value={settings.reminders} onChange={(reminders) => change({ reminders })} />
          {settings.reminders && <ReminderPreferences settings={settings} change={change} />}
          {settings.reminders && <Toggle label="Ruhezeit" value={settings.quiet} onChange={(quiet) => change({ quiet })} />}
          {settings.reminders && settings.quiet && <TimePair start={settings.quietStart} end={settings.quietEnd}
            onChange={(quietStart, quietEnd) => change({ quietStart, quietEnd })} />}
        </>}
        {page === 5 && <DisplayPreferences settings={settings} change={change} />}
        {page === 6 && <>
          <View style={{ alignItems: 'center' }}><Goat settings={settings} size={96} /></View>
          <Toggle label="Bibelverse anzeigen" value={settings.faith} onChange={(faith) => change({ faith })} />
          <GoatPreferences settings={settings} change={change} compact />
          {first && <CheckRow label={`Erste Priorität: ${starterTitle}`} checked={starter} onPress={() => setStarter((value) => !value)} />}
        </>}
      </Card>
      <Card tint="lavender"><Text>{summary[page]}</Text></Card>
      {!valid && <Message>Gib die Zeiten als HH:MM ein. Beginn und Ende müssen verschieden sein.</Message>}
      <Button label={page === pages.length - 1 ? 'Zu meinem Tag' : 'Weiter'} icon="arrow-right" disabled={!valid}
        onPress={() => page === pages.length - 1 ? finish() : setPage(page + 1)} />
      <View style={styles.wrap}>
        {page > 0 && <Button label="Zurück" tone="secondary" onPress={() => setPage(page - 1)} />}
        <Button label={first ? 'Später einrichten' : 'Abbrechen'} tone="quiet" onPress={skip} />
      </View>
    </Screen>
  </AppearanceProvider>;
}
