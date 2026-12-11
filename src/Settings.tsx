import { useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { useApp } from './context';
import { exportData } from './export-data';
import { DayPreferences, DifficultyChoices, DisplayPreferences, GoalChoices, ReminderPreferences, SavedTimePair } from './Preferences';
import { TimePicker } from './TimePicker';
import { Button, Card, Message, Screen, Section, Text, Toggle, confirmAction, styles } from './ui';

export function SettingsScreen() {
  const { data, changeSettings, enableReminders, reminderStatus, open, reset, toast } = useApp();
  const [requesting, setRequesting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const settings = data.settings;

  async function toggleReminders(value: boolean) {
    setRequesting(true);
    try { await enableReminders(value); } finally { setRequesting(false); }
  }

  async function shareData() {
    setExporting(true);
    try {
      await exportData(data);
    } catch {
      toast('Der Export hat gerade nicht geklappt. Versuch es noch einmal.');
    } finally { setExporting(false); }
  }

  return <Screen title="Einstellungen">
    {Platform.OS === 'web' && <Section title="Auf dem Handy installieren"><Card tint="mint">
      <Text>Öffne diese Seite auf dem Pixel in Chrome. Wähle im Browsermenü «Zum Startbildschirm hinzufügen» und dann «Installieren».</Text>
    </Card></Section>}
    <Section title="Benachrichtigungen">
      <Card>
        {reminderStatus === 'unsupported'
          ? <Message>Für Handy-Mitteilungen brauchst du einen Browser mit Web Push oder die installierte native App.</Message>
          : <>
            <Toggle label="Handy-Mitteilungen" value={settings.reminders} onChange={(value) => {
              if (!requesting) void toggleReminders(value);
            }} />
            {reminderStatus === 'denied' && <>
              <Message>Erlaube Erinnerungen in den Geräteeinstellungen und schalte sie hier ein.</Message>
              <Button tone="secondary" label="Geräteeinstellungen öffnen" onPress={() => void Linking.openSettings().catch(() => {
                toast('Die Geräteeinstellungen konnten nicht geöffnet werden.');
              })} />
            </>}
            {reminderStatus === 'error' && <Message>{Platform.OS === 'web' ? 'Web Push ist nicht erreichbar. Die Online-Version braucht eine eingerichtete Push-Verbindung.' : 'Die Erinnerungen konnten gerade nicht aktualisiert werden.'}</Message>}
          </>}
        <ReminderPreferences settings={settings} change={changeSettings} />
        <Toggle label="Täglicher Check-in" value={settings.dailyReminder}
          onChange={(dailyReminder) => changeSettings({ dailyReminder })} hint="Eine kurze Einladung, bei Ziegli vorbeizuschauen." />
        {settings.dailyReminder && <TimePicker label="Check-in-Zeit" value={settings.dailyReminderTime}
          onChange={(dailyReminderTime) => changeSettings({ dailyReminderTime })} />}
        <Toggle label="Ruhezeit" value={settings.quiet} onChange={(quiet) => changeSettings({ quiet })}
          hint="Während dieser Zeit plant die App keine Hinweise." />
        {settings.quiet && <SavedTimePair start={settings.quietStart} end={settings.quietEnd}
          onSave={(quietStart, quietEnd) => changeSettings({ quietStart, quietEnd })} />}
        <Toggle label="Neutraler Sperrbildschirmtext" value={settings.privateReminders}
          onChange={(privateReminders) => changeSettings({ privateReminders })} hint="Aufgaben- und Routinenamen bleiben verborgen." />
      </Card>
    </Section>
    <Section title="Darstellung und Ton"><Card><DisplayPreferences settings={settings} change={changeSettings} />
      <Toggle label="Zieglis Knabbergeräusche" value={settings.sound} onChange={(sound) => changeSettings({ sound })} />
    </Card></Section>
    <Section title="Mein Alltag">
      <Card>
        <Text variant="label">Was soll leichter werden?</Text>
        <GoalChoices value={settings.goals} onChange={(goals) => changeSettings({ goals })} />
        <Text variant="label">Typische Schwierigkeiten</Text>
        <DifficultyChoices value={settings.hurdles} change={(hurdles) => changeSettings({ hurdles })} />
        <DayPreferences settings={settings} change={changeSettings} />
        <SavedTimePair start={settings.start} end={settings.end} onSave={(start, end) => changeSettings({ start, end })} />
        <Button tone="secondary" label="Einrichtung öffnen" icon="settings" onPress={() => open({ name: 'onboarding' })} />
      </Card>
    </Section>
    <Section title="Datenschutz">
      <Card>
        <Text>Deine Daten werden im App-Speicher dieses Geräts abgelegt. Es gibt kein Konto und keine Analyse- oder Werbedienste.</Text>
        <Text variant="small" tone="muted">Gerätesicherungen und geteilte Exporte werden vom Betriebssystem oder vom gewählten Dienst verwaltet.</Text>
        <View style={styles.wrap}>
          <Button tone="secondary" label="Daten exportieren" icon="download" disabled={exporting} onPress={() => void shareData()} />
          <Button tone="danger" label="Lokale Daten löschen" icon="trash-2" onPress={() => confirmAction(
            'Lokale Daten löschen?', 'Aufgaben, Routinen, Einstellungen und Fortschritt werden auf diesem Gerät gelöscht.',
            'Daten löschen', () => void reset(),
          )} />
        </View>
      </Card>
    </Section>
    <Text variant="small" tone="muted">ADHS-Regulator ist ein Werkzeug für die Alltagsorganisation.</Text>
  </Screen>;
}
