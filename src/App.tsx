import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, AppState, BackHandler, KeyboardAvoidingView, Platform, Pressable,
  StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppStateContext, type AppContext, type ReminderStatus, type Route } from './context';
import { settleFocus } from './activity';
import { CalendarScreen } from './Calendar';
import { CustomizeScreen } from './Customize';
import { FocusScreen } from './Focus';
import { JournalScreen, ThoughtScreen } from './Journal';
import { MeadowScreen } from './Garden';
import { HelpScreen } from './Help';
import { award, dayOf, hasGap, id, isQuiet, newFocus, type FocusSubject, type Settings, type Tab } from './model';
import { NoticesScreen } from './Notices';
import { listenForNotifications, remindersSupported, requestReminderPermission, syncNotifications, type ReminderResponse } from './notifications';
import { Onboarding } from './Onboarding';
import { Profile, VersesScreen } from './Profile';
import { plannedReminders } from './reminder-plan';
import { RoutineDetails, RoutineEditor, Routines } from './Routines';
import { SettingsScreen } from './Settings';
import { useStore } from './store';
import { TaskEditor, Tasks } from './Tasks';
import { Today } from './Today';
import { BundleCelebration, Watering } from './Watering';
import { AppearanceProvider, Button, Icon, IconButton, Text, colors, styles, type IconName } from './ui';

const tabs: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Heute', icon: 'sun' }, { id: 'tasks', label: 'Aufgaben', icon: 'check-square' },
  { id: 'routines', label: 'Routinen', icon: 'repeat' }, { id: 'focus', label: 'Fokus', icon: 'target' },
  { id: 'profile', label: 'Profil', icon: 'user' },
];
const tabScreens = { today: Today, tasks: Tasks, routines: Routines, focus: FocusScreen, profile: Profile };

export default function App() {
  return <SafeAreaProvider><Main /></SafeAreaProvider>;
}

function Main() {
  const { bundleAward, dismissBundleAward, data, loadError, saveError, watering, dismissWatering, load, update, reset: clearData, retrySave } = useStore();
  const [tab, setTab] = useState<Tab>('today');
  const [calendarDate, setCalendarDay] = useState<string | null>(null);
  const [calendarMode, setCalendarMode] = useState<'day' | 'week'>('day');
  const [stack, setStack] = useState<Route[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [activation, setActivation] = useState(0);
  const [reminderStatus, setReminderStatus] = useState<ReminderStatus>(remindersSupported ? 'ok' : 'unsupported');
  const [flash, setFlash] = useState('');
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const today = dayOf(now);
  const welcome = !!data?.rewards[`welcome:${today}`] && data.welcomeDismissedOn !== today;
  const lastSeen = data?.lastSeen;
  const onboarded = data?.onboarded;
  const route = stack.at(-1);
  const { width, fontScale } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 1024 && !!onboarded;
  const stackedTabs = width < 300 || fontScale > 1.27 || data?.settings.font === 'xl'
    || (width < 360 && data?.settings.font === 'large');

  const open = useCallback((route: Route) => {
    if (route.name === 'calendar') {
      setCalendarMode('day');
      setCalendarDay(null);
    }
    setStack((previous) => [...previous, route]);
  }, []);
  const back = useCallback(() => setStack((previous) => previous.slice(0, -1)), []);
  const selectTab = useCallback((tab: Tab) => {
    setStack([]);
    setTab(tab);
  }, []);

  const toast = useCallback((text: string) => {
    setFlash(text);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(''), 3100);
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text);
  }, []);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  useEffect(() => {
    const clock = setInterval(() => { setNow(new Date()); update((state) => state); }, 20_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setNow(new Date());
      update((current) => current);
      setActivation((current) => current + 1);
    });
    return () => { clearInterval(clock); subscription.remove(); };
  }, [update]);

  useEffect(() => {
    if (!onboarded || lastSeen === today) return;
    const returning = hasGap(lastSeen ?? null, today);
    update((previous) => {
      const next = { ...previous, lastSeen: today, snoozes: previous.snoozes.filter((item) => item.at > Date.now()) };
      return returning ? award(next, `welcome:${today}`, 2) : next;
    });
  }, [onboarded, lastSeen, today, update]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route) { back(); return true; }
      if (tab !== 'today') { selectTab('today'); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [back, route, selectTab, tab]);

  const reminderPlan = useMemo(() => data ? JSON.stringify(plannedReminders(data, now)) : null, [data, now]);
  const enabled = data?.settings.reminders;
  useEffect(() => {
    if (reminderPlan === null || !remindersSupported) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      void syncNotifications(JSON.parse(reminderPlan), enabled !== true).then(
        (status) => { if (!cancelled && enabled) setReminderStatus(status); },
        () => { if (!cancelled && enabled) setReminderStatus('error'); },
      );
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [reminderPlan, enabled, activation]);

  const notificationResponse = useCallback(({ target, snooze, title, body }: ReminderResponse) => {
    if (snooze) {
      const at = Date.now() + 10 * 60_000;
      const notificationId = `snooze-${id()}`;
      update((previous) => {
        if (!previous.settings.reminders || isQuiet(new Date(at), previous.settings)) return previous;
        return { ...previous, snoozes: [...previous.snoozes.filter((item) => item.at > Date.now() && item.target !== target),
          { id: notificationId, at, title, body, target }] };
      });
      toast('Die nächste Erinnerung richtet sich nach deinen Ruhezeiten.');
      return;
    }
    const [kind, itemId] = target.split(':');
    if (kind === 'focus') selectTab('focus');
    if (kind === 'today') selectTab('today');
    if (kind === 'task' && itemId) { selectTab('tasks'); open({ name: 'task', id: itemId }); }
    if (kind === 'routine' && itemId) { selectTab('routines'); open({ name: 'routine', id: itemId }); }
  }, [open, selectTab, toast, update]);

  useEffect(() => {
    if (!onboarded) return;
    return listenForNotifications(notificationResponse);
  }, [notificationResponse, onboarded]);

  function changeSettings(patch: Partial<Settings>) {
    update((previous) => ({ ...previous, settings: { ...previous.settings, ...patch } }));
  }

  async function enableReminders(enabled: boolean) {
    if (!enabled) {
      changeSettings({ reminders: false });
      setReminderStatus(remindersSupported ? 'ok' : 'unsupported');
      return;
    }
    if (!remindersSupported) {
      toast('Lokale Erinnerungen sind auf iPhone und Android verfügbar.');
      return;
    }
    try {
      const granted = await requestReminderPermission();
      changeSettings({ reminders: granted });
      setReminderStatus(granted ? 'ok' : 'denied');
      if (!granted) toast('Erinnerungen lassen sich später in den Einstellungen erlauben.');
    } catch {
      setReminderStatus('error');
      toast('Erinnerungen konnten gerade nicht aktiviert werden.');
    }
  }

  async function reset() {
    selectTab('today');
    setCalendarDay(null);
    await Promise.all([clearData(), syncNotifications([], true).catch(() => {})]);
    setReminderStatus(remindersSupported ? 'ok' : 'unsupported');
  }

  function startFocus(target: string | FocusSubject | null, minutes = 2) {
    const started = Date.now();
    update((previous) => {
      const state = settleFocus(previous, started, true);
      const subject = typeof target === 'string' ? { kind: 'task' as const, id: target } : target;
      const taskId = subject?.kind === 'task' ? subject.id : null;
      const task = previous.tasks.find((item) => item.id === taskId);
      const key = task?.steps.find((step) => !step.done)?.id ?? subject?.id ?? 'solo';
      const day = dayOf(new Date(started));
      return award({ ...state, focus: { ...newFocus(taskId, minutes, started), subject } }, `focus-start:${day}:${key}`);
    });
    setNow(new Date(started));
    selectTab('focus');
    toast('Du hast den Einstieg geschafft.');
  }

  const context: AppContext | null = data ? {
    data, today, now, calendarDay: calendarDate ?? today, setCalendarDay, calendarMode, setCalendarMode,
    update, changeSettings, reset, selectTab, open, back, startFocus, toast,
    welcome, dismissWelcome: () => update((previous) => ({ ...previous, welcomeDismissedOn: today })), reminderStatus, enableReminders,
  } : null;
  const ActiveTab = tabScreens[tab];

  const navigation = <>
          {onboarded && (desktop || !route) && <View style={[local.tabFrame, desktop && local.rail]}>
            {desktop && <View style={local.railTitle}><Icon name="sun" size={24} /><Text variant="section">ADHS-Regulator</Text></View>}<View style={[local.tabs, stackedTabs && local.tabsWrap, desktop && local.railTabs]} accessibilityRole="tablist" accessibilityLabel="Hauptnavigation">
            {tabs.map((item) => <Pressable key={item.id} accessibilityRole="tab" accessibilityLabel={item.label}
              accessibilityState={{ selected: tab === item.id }} onPress={() => selectTab(item.id)}
              style={({ pressed }) => [local.tab, stackedTabs ? local.tabWide : undefined, desktop && local.railTab, desktop && item.id === tab && local.railActive, pressed && styles.pressed]}>
              <View style={[local.tabIcon, item.id === tab && local.tabActive]}><Icon name={item.icon}
                color={item.id === tab ? colors.purple : colors.muted} size={19} /></View>
              <Text variant="caption" tone={item.id === tab ? 'purple' : 'muted'} style={local.tabLabel}>{item.label}</Text>
            </Pressable>)}
          </View></View>}
  </>;

  return <SafeAreaView style={local.safe}>
    <StatusBar barStyle="dark-content" />
    <KeyboardAvoidingView style={local.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {!data ? <View style={local.loading}>
        {loadError ? <>
          <Text>Deine Daten konnten gerade nicht geladen werden.</Text>
          <Button label="Erneut versuchen" onPress={() => void load()} />
        </> : <ActivityIndicator color={colors.purple} accessibilityLabel="Daten werden geladen" />}
      </View> : <AppStateContext.Provider value={context}>
        <AppearanceProvider value={data.settings}>
          <View style={[local.workspace, desktop && local.workspaceWide]}>
          {desktop && navigation}
          <View style={local.mainPane}>
          {!onboarded && <View style={local.brand}><Icon name="sun" /><Text variant="label">ADHS-Regulator</Text></View>}
          {onboarded && route && <View style={local.back}><IconButton name="arrow-left" label="Zurück" onPress={back} /></View>}
          {saveError && <View style={local.error}>
            <Text variant="small">Änderungen konnten gerade nicht gespeichert werden.</Text>
            <Button tone="secondary" label="Erneut speichern" onPress={retrySave} />
          </View>}
          <View style={local.scene}>
            {!onboarded ? <Onboarding first /> : route ? renderRoute(route) : <ActiveTab />}
            {watering && <Watering key={watering.id} activity={watering} onFinish={dismissWatering} reducedMotion={data.settings.reduceMotion} />}
            {bundleAward && <BundleCelebration key={bundleAward.id} count={bundleAward.count} onFinish={dismissBundleAward} reducedMotion={data.settings.reduceMotion} />}
            {!!flash && <View pointerEvents="none" style={local.toast} accessibilityLiveRegion="polite">
              <Text variant="small" tone="paper">{flash}</Text>
            </View>}
          </View>
          </View>
          {!desktop && navigation}
          </View>
        </AppearanceProvider>
      </AppStateContext.Provider>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

function renderRoute(route: Route) {
  switch (route.name) {
    case 'task': return <TaskEditor key={route.id ?? route.kind ?? 'new'} taskId={route.id} kind={route.kind} initialDate={route.date} thoughtId={route.thoughtId} />;
    case 'routine': return <RoutineDetails key={route.id} routineId={route.id} date={route.date} />;
    case 'routineEdit': return <RoutineEditor key={route.id ?? 'new'} routineId={route.id} />;
    case 'settings': return <SettingsScreen />;
    case 'verses': return <VersesScreen />;
    case 'onboarding': return <Onboarding first={false} />;
    case 'calendar': return <CalendarScreen />;
    case 'meadow': return <MeadowScreen />;
    case 'customize': return <CustomizeScreen />;
    case 'help': return <HelpScreen topic={route.topic} />;
    case 'notices': return <NoticesScreen />;
    case 'journal': return <JournalScreen />;
    case 'thought': return <ThoughtScreen key={route.id} thoughtId={route.id} />;
  }
}

const local = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scene: { flex: 1 },
  workspace: { flex: 1, minHeight: 0 },
  workspaceWide: { flexDirection: 'row' },
  mainPane: { flex: 1, minWidth: 0, minHeight: 0 },
  rail: { width: 212, paddingHorizontal: 16, borderRightWidth: 1, borderRightColor: colors.stroke, borderTopWidth: 0 },
  railTitle: { gap: 8, paddingTop: 34, paddingBottom: 34 },
  railTabs: { flexDirection: 'column', gap: 6 },
  railTab: { flexDirection: 'row', justifyContent: 'flex-start', flexGrow: 0, flexBasis: 'auto', paddingHorizontal: 8, gap: 8, borderRadius: 6 },
  railActive: { backgroundColor: colors.mint },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 12 },
  brand: { ...styles.row, width: '100%', maxWidth: 780, alignSelf: 'center', paddingHorizontal: 19, paddingTop: 13 },
  back: { paddingHorizontal: 18, paddingTop: 8, width: '100%', maxWidth: 780, alignSelf: 'center' },
  error: { paddingHorizontal: 18, paddingVertical: 9, gap: 8, backgroundColor: colors.peach },
  tabFrame: { borderTopWidth: 1, borderTopColor: colors.stroke, backgroundColor: colors.paper, paddingHorizontal: 4 },
  tabs: { flexDirection: 'row', width: '100%', maxWidth: 780, alignSelf: 'center', paddingTop: 4, paddingBottom: 3 },
  tabsWrap: { flexWrap: 'wrap' },
  tab: { flexGrow: 1, flexBasis: 0, minWidth: 0, minHeight: 56, paddingHorizontal: 1, paddingTop: 3, paddingBottom: 4,
    alignItems: 'center', gap: 2 },
  tabWide: { flexBasis: '33.3%', flexGrow: 0 },
  tabIcon: { height: 27, width: 42, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: colors.lavender },
  tabLabel: { letterSpacing: 0, textAlign: 'center' },
  toast: { position: 'absolute', bottom: 12, left: 20, right: 20, maxWidth: 580, alignSelf: 'center', borderRadius: 15,
    paddingHorizontal: 14, paddingVertical: 9, backgroundColor: colors.dark },
});
