import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useApp } from './context';
import { validTime } from './model';
import { useReducedMotion } from './motion';
import { Button, Chip, IconButton, Text, colors, styles } from './ui';

const hours = Array.from({ length: 24 }, (_, i) => i);
const quickMinutes = Array.from({ length: 12 }, (_, i) => i * 5);
const allMinutes = Array.from({ length: 60 }, (_, i) => i);
const pad = (n: number) => String(n).padStart(2, '0');

export function TimePicker({ label, value, onChange, optional = false }: {
  label: string; value?: string | null; onChange: (time: string) => void; optional?: boolean;
}) {
  const { data } = useApp();
  const reduce = useReducedMotion(data.settings.reduceMotion);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<'hours' | 'minutes'>('hours');
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(0);
  const [precise, setPrecise] = useState(false);
  const current = validTime(value ?? '');

  function begin() {
    const [h, m] = current ? value!.split(':').map(Number) : [8, 0];
    setHour(h);
    setMinute(m);
    setPhase('hours');
    setPrecise(m % 5 !== 0);
    setOpen(true);
  }

  function chooseTime(time: string) {
    onChange(time);
    setOpen(false);
  }

  return <View style={styles.section}>
    <Text variant="label">{label}{optional ? ' (optional)' : ''}</Text>
    <Button tone="secondary" icon="clock" label={current ? `${value} Uhr` : 'Uhrzeit wählen'}
      accessibilityLabel={current ? `${label}, ${value} Uhr ändern` : `${label} wählen`} onPress={begin} />
    <Modal visible={open} transparent animationType={reduce ? 'none' : 'fade'} onRequestClose={() => setOpen(false)}>
      <View style={local.overlay}>
        <View style={local.sheet} accessibilityViewIsModal>
          <View style={styles.between}>
            <Text variant="section" accessibilityRole="header" style={styles.flex}>{phase === 'hours' ? 'Stunde wählen' : 'Minuten wählen'}</Text>
            <IconButton name="x" label="Uhrzeit-Auswahl schliessen" onPress={() => setOpen(false)} />
          </View>
          <View style={styles.wrap}>
            <Chip label={`${pad(hour)} Stunden`} selected={phase === 'hours'} onPress={() => setPhase('hours')} />
            <Chip label={`${pad(minute)} Minuten`} selected={phase === 'minutes'} onPress={() => setPhase('minutes')} />
          </View>
          <ScrollView key={phase} style={local.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.wrap}>
              {(phase === 'hours' ? hours : precise ? allMinutes : quickMinutes).map((n) => <Chip key={n}
                label={pad(n)} accessibilityLabel={phase === 'hours' ? `${pad(n)} Uhr` : `${pad(n)} Minuten übernehmen`}
                selected={phase === 'hours' ? hour === n : minute === n} onPress={() => {
                  if (phase === 'hours') { setHour(n); setPhase('minutes'); }
                  else chooseTime(`${pad(hour)}:${pad(n)}`);
                }} />)}
            </View>
          </ScrollView>
          {phase === 'hours' ? <View style={styles.wrap}>
            {['08:00', '12:00', '18:00', '21:00'].map((time) => <Chip key={time} label={time} selected={value === time}
              accessibilityLabel={`Schnellwahl ${time} Uhr`} onPress={() => chooseTime(time)} />)}
          </View> : <Button tone="quiet" label={precise ? 'Fünf-Minuten-Schritte' : 'Alle Minuten anzeigen'} onPress={() => setPrecise(!precise)} />}
          {optional && current && <Button tone="quiet" label="Uhrzeit entfernen" onPress={() => chooseTime('')} />}
        </View>
      </View>
    </Modal>
  </View>;
}

const local = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 18, backgroundColor: '#32234377' },
  sheet: { borderRadius: 10, padding: 17, gap: 12, backgroundColor: colors.bg, width: '100%', maxWidth: 440, maxHeight: '88%' },
  scroll: { flexGrow: 0, flexShrink: 1 },
});
