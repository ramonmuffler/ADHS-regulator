import { Pressable, StyleSheet, View } from 'react-native';
import { calendarDays, shiftMonth } from './calendar-dates';
import { useApp } from './context';
import { formatDay, routineOn, routineProgress, weekdays } from './model';
import { Button, Card, IconButton, LinkCard, Screen, Section, Text, colors, styles } from './ui';

const fullDate = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } as const;

export function CalendarScreen() {
  const { data, today, open, calendarDay: selected, setCalendarDay } = useApp();
  const month = shiftMonth(selected, 0);
  const days = calendarDays(month);
  const planned = data.tasks.filter((task) => task.due === selected || task.priority === selected || task.completedOn === selected)
    .sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'));
  const routines = data.routines.filter((routine) => routineOn(routine, selected));
  const flowers = new Set(data.garden.blooms);
  const tasksByDay = new Map<string, number>();
  for (const task of data.tasks) {
    for (const day of new Set([task.due, task.priority, task.completedOn])) {
      if (day) tasksByDay.set(day, (tasksByDay.get(day) ?? 0) + 1);
    }
  }

  function changeMonth(offset: number) {
    const target = shiftMonth(month, offset);
    setCalendarDay(target === shiftMonth(today, 0) ? today : target);
  }

  return <Screen title="Kalender" subtitle="Tippe auf einen Tag, um seine Aufgaben, Termine und Routinen zu sehen.">
    <View style={styles.section}>
      <View style={styles.between}>
        <IconButton name="chevron-left" label="Vorheriger Monat" onPress={() => changeMonth(-1)} />
        <Text variant="section" accessibilityRole="header" style={[styles.flex, local.center]}>
          {formatDay(month, { month: 'long', year: 'numeric' })}
        </Text>
        <IconButton name="chevron-right" label="Nächster Monat" onPress={() => changeMonth(1)} />
      </View>
      <View style={local.calendar}>
        <View style={local.week} aria-hidden>
          {weekdays.map((day) => <Text key={day.id} variant="caption" maxFontSizeMultiplier={1.2}
            tone="muted" style={local.column}>{day.name}</Text>)}
        </View>
        {Array.from({ length: days.length / 7 }, (_, week) => <View key={week} style={local.week}>
          {days.slice(week * 7, (week + 1) * 7).map((day) => {
            const entries = (tasksByDay.get(day) ?? 0) + data.routines.filter((routine) => routineOn(routine, day)).length;
            const hasFlower = flowers.has(day);
            const active = selected === day;
            const date = formatDay(day, fullDate);
            const label = [date, day === today && 'heute', entries > 0 && `${entries} ${entries === 1 ? 'Eintrag' : 'Einträge'}`,
              hasFlower && 'Tagesblume gesammelt'].filter(Boolean).join(', ');
            return <Pressable key={day} accessibilityRole="button" accessibilityLabel={label}
              accessibilityState={{ selected: active }} onPress={() => setCalendarDay(day)}
              style={({ pressed }) => [local.column, local.cell, day === today && local.today, active && local.selected,
                pressed && styles.pressed]}>
              <Text tone={active ? 'paper' : day.slice(0, 7) === month.slice(0, 7) ? 'ink' : 'muted'}
                variant="small" maxFontSizeMultiplier={1.4}>{Number(day.slice(-2))}</Text>
              <View style={local.markers} aria-hidden>
                {entries > 0 && <View style={[local.marker, active && local.activeMarker]} />}
                {hasFlower && <View style={[local.marker, local.flowerMarker]} />}
              </View>
            </Pressable>;
          })}
        </View>)}
      </View>
      <View style={styles.between}>
        <View style={[styles.flex, { gap: 4 }]}>
          <Text variant="small" tone="muted">Violett zeigt Einträge. Rosa zeigt eine gesammelte Blume.</Text>
        </View>
        {selected !== today && <Button label="Zu heute" tone="secondary" onPress={() => setCalendarDay(today)} />}
      </View>
    </View>
    <Section title={formatDay(selected, fullDate)}>
      {planned.map((task) => <LinkCard key={task.id} title={task.title}
        icon={task.done ? 'check' : task.kind === 'appointment' ? 'clock' : 'check-square'}
        tint={task.kind === 'appointment' ? 'peach' : 'rose'}
        detail={[task.kind === 'appointment' ? 'Termin' : 'Aufgabe', task.time, task.done ? 'Erledigt' : task.skippedOn === selected ? 'Ausgelassen' : null].filter(Boolean).join(' · ')}
        onPress={() => open({ name: 'task', id: task.id })} />)}
      {routines.map((routine) => <LinkCard key={routine.id} title={routine.title} icon="repeat" tint="mint"
        detail={[routine.time, routine.log[selected]?.status ? (routine.log[selected]?.status === 'moved' ? 'Verschoben' : 'Ausgelassen')
          : `${routineProgress(routine, selected)} von ${routine.steps.length} Schritten`].filter(Boolean).join(' · ')}
        onPress={() => open({ name: 'routine', id: routine.id, date: selected })} />)}
      {!planned.length && !routines.length && <Card tint="sky"><Text>Für diesen Tag ist noch nichts geplant.</Text></Card>}
      <View style={styles.wrap}>
        <Button label="Aufgabe für diesen Tag" icon="plus" onPress={() => open({ name: 'task', date: selected })} />
        <Button label="Termin an diesem Tag" icon="clock" tone="secondary"
          onPress={() => open({ name: 'task', kind: 'appointment', date: selected })} />
      </View>
    </Section>
  </Screen>;
}

const local = StyleSheet.create({
  center: { textAlign: 'center' },
  calendar: { paddingVertical: 7, borderRadius: 19, backgroundColor: colors.paper, borderColor: colors.stroke, borderWidth: 1 },
  week: { flexDirection: 'row', alignItems: 'center' },
  column: { flexGrow: 1, flexBasis: 0, minWidth: 0, textAlign: 'center', alignItems: 'center', justifyContent: 'center' },
  cell: { borderRadius: 10, minHeight: 48, gap: 3 },
  today: { backgroundColor: colors.butter },
  selected: { backgroundColor: colors.purple },
  markers: { flexDirection: 'row', gap: 3, height: 5, alignItems: 'center' },
  marker: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.purple },
  activeMarker: { backgroundColor: colors.paper },
  flowerMarker: { backgroundColor: '#A93F69' },
});
