import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { calendarDays, shiftMonth, weekDays } from './calendar-dates';
import { useApp } from './context';
import { InfoButton } from './Help';
import { addDays, formatDay, routineOn, weekdays, type Day } from './model';
import { routineStatus } from './Routines';
import { useReducedMotion } from './motion';
import { TaskRow } from './Tasks';
import { Button, Card, Chip, IconButton, LinkCard, Screen, Section, Text, colors, styles } from './ui';

const fullDate = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } as const;

export function CalendarScreen() {
  const { data, today, open, calendarDay: selected, setCalendarDay, calendarMode: mode, setCalendarMode } = useApp();
  const [browsingMonth, setBrowsingMonth] = useState<Day | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const reduced = useReducedMotion(data.settings.reduceMotion);
  const month = browsingMonth ?? shiftMonth(selected, 0);
  const monthDays = calendarDays(month);
  const week = weekDays(selected);
  const days = mode === 'week' ? week : [selected];
  const flowers = new Set(data.garden.blooms);

  function showDay(day: Day, fromMonth = false) {
    setCalendarDay(day);
    setBrowsingMonth(null);
    if (fromMonth) scroll.current?.scrollTo({ y: 0, animated: !reduced });
  }

  function entries(day: Day) {
    return [
      ...data.tasks.filter((task) => task.due === day || task.priority === day || task.completedOn === day)
        .map((task) => ({ type: 'task' as const, entry: task })),
      ...data.routines.filter((routine) => routineOn(routine, day) || routine.log[day])
        .map((routine) => ({ type: 'routine' as const, entry: routine })),
    ].sort((a, b) => (a.entry.time ?? '99:99').localeCompare(b.entry.time ?? '99:99'));
  }

  function dateCell(day: Day, inMonth: boolean) {
    const active = selected === day;
    const count = entries(day).length;
    const hasFlower = flowers.has(day);
    const label = [formatDay(day, fullDate), day === today && 'heute', count > 0 && `${count} ${count === 1 ? 'Eintrag' : 'Einträge'}`,
      hasFlower && 'Tagesblume gesammelt'].filter(Boolean).join(', ');
    return <Pressable key={day} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }}
      onPress={() => showDay(day, inMonth)} style={({ pressed }) => [local.column, local.cell, day === today && local.today,
        active && local.selected, pressed && styles.pressed]}>
      {!inMonth && <Text variant="caption" tone={active ? 'paper' : 'muted'} maxFontSizeMultiplier={1.2}>
        {weekdays[week.indexOf(day)].name}
      </Text>}
      <Text variant="label" tone={active ? 'paper' : !inMonth || day.startsWith(month.slice(0, 7)) ? 'ink' : 'muted'}
        maxFontSizeMultiplier={1.3}>{Number(day.slice(-2))}</Text>
      <View style={local.markers} aria-hidden>
        {count > 0 && <View style={[local.marker, active && local.activeMarker]} />}
        {hasFlower && <View style={[local.marker, local.flowerMarker]} />}
      </View>
    </Pressable>;
  }

  const period = mode === 'day' ? formatDay(selected, fullDate) :
    `${formatDay(week[0])} – ${formatDay(week[6])}`;
  return <Screen title="Kalender" right={<InfoButton topic="calendar" />} scrollRef={scroll}>
    <View style={styles.wrap}>
      <Chip label="Tag" selected={mode === 'day'} onPress={() => setCalendarMode('day')} />
      <Chip label="Woche" selected={mode === 'week'} onPress={() => setCalendarMode('week')} />
      <Button label="Heute" tone="secondary" disabled={selected === today} onPress={() => showDay(today)} />
    </View>
    <Card tint="sky" style={local.header}>
      <View style={styles.between}>
        <IconButton name="chevron-left" label={mode === 'day' ? 'Vorheriger Tag' : 'Vorherige Woche'}
          onPress={() => showDay(addDays(selected, mode === 'day' ? -1 : -7))} />
        <Text variant="label" accessibilityRole="header" style={[styles.flex, local.center]}>{period}</Text>
        <IconButton name="chevron-right" label={mode === 'day' ? 'Nächster Tag' : 'Nächste Woche'}
          onPress={() => showDay(addDays(selected, mode === 'day' ? 1 : 7))} />
      </View>
      <View style={local.week}>{week.map((day) => dateCell(day, false))}</View>
    </Card>

    <View style={styles.wrap}>
      <Button label="Aufgabe am gewählten Tag" icon="plus" onPress={() => open({ name: 'task', date: selected })} />
      <Button label="Termin am gewählten Tag" icon="clock" tone="secondary"
        onPress={() => open({ name: 'task', kind: 'appointment', date: selected })} />
    </View>

    {days.map((day) => {
      const agenda = entries(day);
      return <Section key={day} title={formatDay(day, { weekday: 'long', day: 'numeric', month: 'long' })}>
        {!agenda.length && <Text tone="muted" variant="small">Für diesen Tag ist nichts eingetragen.</Text>}
        {agenda.map(({ type, entry }) => {
          if (type === 'task') return <TaskRow key={entry.id} task={entry} showDate={false} />;
          const status = routineStatus(entry, day);
          return <LinkCard key={entry.id} icon={status.icon} tint={status.tint} title={entry.title}
            detail={[entry.time, 'Routine', status.label, 'progress' in status ? status.progress : null].filter(Boolean).join(' · ')}
            onPress={() => open({ name: 'routine', id: entry.id, date: day })} />;
        })}
      </Section>;
    })}

    <Section title="Im Monat springen">
      <View style={styles.between}>
        <IconButton name="chevron-left" label="Vorheriger Monat" onPress={() => setBrowsingMonth(shiftMonth(month, -1))} />
        <Text variant="label" style={[styles.flex, local.center]}>{formatDay(month, { month: 'long', year: 'numeric' })}</Text>
        <IconButton name="chevron-right" label="Nächster Monat" onPress={() => setBrowsingMonth(shiftMonth(month, 1))} />
      </View>
      <View style={local.calendar}>
        <View style={local.week} aria-hidden>{weekdays.map((day) => <Text key={day.id} variant="caption" tone="muted"
          maxFontSizeMultiplier={1.2} style={local.column}>{day.name}</Text>)}</View>
        {Array.from({ length: monthDays.length / 7 }, (_, row) => <View key={row} style={local.week}>
          {monthDays.slice(row * 7, (row + 1) * 7).map((day) => dateCell(day, true))}
        </View>)}
      </View>
      <Text variant="small" tone="muted">Violett zeigt Einträge. Rosa zeigt eine gesammelte Blume.</Text>
    </Section>
  </Screen>;
}

const local = StyleSheet.create({
  center: { textAlign: 'center' },
  header: { padding: 7 },
  calendar: { paddingVertical: 6, borderRadius: 17, backgroundColor: colors.paper, borderColor: colors.stroke, borderWidth: 1 },
  week: { flexDirection: 'row', alignItems: 'center' },
  column: { flexGrow: 1, flexBasis: 0, minWidth: 0, textAlign: 'center', alignItems: 'center', justifyContent: 'center' },
  cell: { borderRadius: 10, minHeight: 44, paddingVertical: 3 },
  today: { backgroundColor: colors.butter },
  selected: { backgroundColor: colors.purple },
  markers: { flexDirection: 'row', gap: 3, height: 6, alignItems: 'center' },
  marker: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.purple },
  activeMarker: { backgroundColor: colors.paper },
  flowerMarker: { backgroundColor: '#C84072' },
});
