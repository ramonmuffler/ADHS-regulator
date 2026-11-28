import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useApp } from './context';
import { CarrotArt, CarrotBundleArt, FlowerArt } from './GardenArt';
import { feedCarrot, gardenProgress } from './garden-progress';
import { Goat, goatBackdrops } from './Goat';
import { InfoButton } from './Help';
import type { Day, Settings } from './model';
import { useReducedMotion } from './motion';
import { Button, Card, Icon, LinkCard, Progress, Screen, Text, colors, styles } from './ui';
import { dailyVerse, translation, type Verse } from './verses';

export function HomeGoat() {
  const { data, today, open } = useApp();
  const { settings } = data;
  const look = () => open({ name: 'meadow' });
  return <Card style={[local.home, { backgroundColor: goatBackdrops[settings.backdrop] }]}>
    <GoatSpeech settings={settings} verse={settings.faith ? dailyVerse(today) : undefined} title="Vers des Tages" onGoatPress={look} />
    <View style={styles.wrap}>
      <Button tone="secondary" label="Wiese öffnen" accessibilityLabel="Ziegli gross ansehen" onPress={look} style={local.grow} />
      {settings.faith && <Button tone="quiet" label="I need a verse" onPress={() => open({ name: 'verses' })} style={local.grow} />}
    </View>
  </Card>;
}

export function GoatSpeech({ settings, verse, title, onGoatPress }: {
  settings: Settings; verse?: Verse; title: string; onGoatPress?: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 300 || fontScale > 1.2 || settings.font !== 'normal';
  const goat = <Goat settings={settings} scene size={stacked ? 116 : width < 360 ? 78 : 98} decorative />;
  return (
    <View style={[local.conversation, stacked && local.stackedConversation]}>
      {onGoatPress ? <Pressable accessibilityRole="button" accessibilityLabel={`${settings.goatName} gross ansehen und Wiese öffnen`}
        onPress={onGoatPress} style={({ pressed }) => [local.homeGoat, pressed && styles.pressed]}>{goat}</Pressable>
        : <View style={local.homeGoat}>{goat}</View>}
      {verse ? <View style={[local.bubble, stacked && local.stackedBubble]}>
        <View style={[local.tail, stacked && local.stackedTail]} aria-hidden />
        <Text variant="caption" tone="purple">{title.toUpperCase()}</Text>
        <Text variant="small" style={styles.flex}>«{verse.text}»</Text>
        <Text variant="small" tone="lilacInk">{verse.ref} · {translation}</Text>
      </View> : <Text variant="section" style={stacked ? local.center : styles.flex}>Hallo, ich bin {settings.goatName}!</Text>}
    </View>
  );
}

export function TodayFlower() {
  const { data, today, open } = useApp();
  const { done, total, required, ratio } = gardenProgress(data.tasks, today);
  const archived = data.garden.blooms.includes(today);
  const reduced = useReducedMotion(data.settings.reduceMotion);
  const previous = useRef({ today, done });
  const [drop] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const watered = previous.current.today === today && done > previous.current.done;
    previous.current = { today, done };
    if (!watered || reduced) return;
    drop.setValue(0);
    const sprinkle = Animated.sequence([
      Animated.timing(drop, { toValue: 1, duration: 190, useNativeDriver: true }),
      Animated.delay(400),
      Animated.timing(drop, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]);
    sprinkle.start();
    return () => sprinkle.stop();
  }, [done, drop, reduced, today]);

  const detail = archived ? 'Deine Blume ist auf der Wiese.'
    : 'Hake mindestens vier Aufgaben und alles ab, was du dir für heute vorgenommen hast. Auch die Inbox zählt.';
  return <Card tint="butter" style={local.flowerCard}>
    <View style={styles.between}>
      <View style={local.flowerArt}>
        <FlowerArt day={today} ratio={archived ? 1 : ratio} size={86} />
        {done > 0 && <View style={local.water} aria-hidden><Icon name="droplet" color="#37678F" size={15} /></View>}
        <Animated.View pointerEvents="none" aria-hidden style={[local.sprinkle, { opacity: drop,
          transform: [{ translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-10, 3] }) }] }]}>
          <Icon name="droplet" color="#37678F" size={19} />
        </Animated.View>
      </View>
      <View style={styles.flex}>
        <Text variant="section" accessibilityRole="header">Deine Tagesblume</Text>
        <Text variant="small">{archived ? 'Voll aufgeblüht' : `${done} von ${required} Aufgaben erledigt`}</Text>
        <Text variant="small" tone="muted">{detail}</Text>
      </View>
    </View>
    {(total > 0 || archived) && <Progress value={archived ? 1 : ratio} label="Wachstum der Tagesblume" color="#8B527F" track="#FFFFFF" />}
    {archived && <Button tone="secondary" icon="arrow-right" label="Blume auf der Wiese ansehen" onPress={() => open({ name: 'meadow' })} />}
  </Card>;
}

const plantsPerPage = 16;
const bunchGreeting = 'Ich liebe Rüeblis!';
const hearts = [
  { x: -55, y: 22, size: 20, color: '#BD336E' }, { x: -33, y: 43, size: 28, color: '#D44673' },
  { x: -8, y: 28, size: 23, color: '#F578A3' }, { x: 19, y: 51, size: 28, color: '#A65CB4' },
  { x: 55, y: 34, size: 22, color: '#CF4679' },
];
type Snack = 'carrots' | 'bundles';

export function MeadowScreen() {
  const { data, open, update } = useApp();
  const { settings, garden } = data;
  const [page, setPage] = useState(0);
  const [snack, setSnack] = useState<Snack | null>(null);
  const [phase, setPhase] = useState<'ready' | 'flying' | 'chewing'>('ready');
  const [motion] = useState(() => new Animated.Value(0));
  const [heartMotion] = useState(() => new Animated.Value(0));
  const spoken = useRef(false);
  const voice = useRef<Speech.Voice | undefined>(undefined);
  const voiceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const player = useAudioPlayer(require('../assets/goat-crunch.wav'));
  const scroll = useRef<ScrollViewInstance>(null);
  const reduced = useReducedMotion(settings.reduceMotion);
  const lastPage = Math.max(0, Math.ceil(garden.blooms.length / plantsPerPage) - 1);
  const flowers = garden.blooms.slice().reverse().slice(page * plantsPerPage, (page + 1) * plantsPerPage);

  useEffect(() => {
    let active = true;
    if (settings.sound) void Speech.getAvailableVoicesAsync().then((voices) => {
      if (active) voice.current = voices.find((item) => item.language.toLowerCase() === 'de-ch')
        ?? voices.find((item) => item.language.toLowerCase() === 'de-de') ?? voices.find((item) => item.language.startsWith('de'));
    }).catch(() => {});
    return () => { active = false; };
  }, [settings.sound]);

  useEffect(() => () => {
    motion.stopAnimation();
    heartMotion.stopAnimation();
    clearTimeout(voiceTimer.current);
    if (spoken.current) void Speech.stop().catch(() => {});
  }, [heartMotion, motion]);

  function feed(kind: Snack) {
    if (!garden[kind] || phase !== 'ready') return;
    update((state) => feedCarrot(state, kind));
    setSnack(kind);
    scroll.current?.scrollTo({ y: 0, animated: !reduced });
    if (settings.sound) {
      void player.seekTo(0).then(() => player.play()).catch(() => {});
      if (kind === 'bundles') voiceTimer.current = setTimeout(() => {
        try {
          spoken.current = true;
          Speech.speak(bunchGreeting, { language: voice.current?.language ?? 'de-DE', voice: voice.current?.identifier,
            pitch: 1.22, rate: .94, onError: () => {} });
        } catch {
          spoken.current = false;
        }
      }, 760);
    }
    if (reduced) return;
    setPhase('flying');
    motion.setValue(0);
    Animated.timing(motion, { toValue: 1, duration: 530, useNativeDriver: true }).start(({ finished }) => {
      if (!finished) return;
      setPhase('chewing');
      heartMotion.setValue(0);
      Animated.timing(heartMotion, { toValue: 1, duration: 1900, useNativeDriver: true }).start(({ finished }) => {
        if (finished) setPhase('ready');
      });
    });
  }

  const busy = phase !== 'ready';
  const fed = !!snack && phase !== 'flying';
  return <Screen title={`Wiese von ${settings.goatName}`} scrollRef={scroll} right={<InfoButton topic="meadow" />}>
    <MeadowScene settings={settings} flowers={flowers} chewing={phase === 'chewing'}>
      {phase === 'flying' && !reduced && <Animated.View pointerEvents="none" aria-hidden style={[local.flyingCarrot, {
        opacity: motion.interpolate({ inputRange: [0, .78, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateX: motion.interpolate({ inputRange: [0, 1], outputRange: [91, 0] }) },
          { translateY: motion.interpolate({ inputRange: [0, .6, 1], outputRange: [49, -19, 0] }) },
          { scale: motion.interpolate({ inputRange: [0, .75, 1], outputRange: [1.1, .82, .15] }) },
        ],
      }]}>{snack === 'bundles' ? <CarrotBundleArt size={66} /> : <CarrotArt size={48} />}</Animated.View>}
      {phase === 'chewing' && !reduced && hearts.map((heart, index) => <Animated.View key={heart.x} aria-hidden
        pointerEvents="none" style={[local.floatingHeart, {
          marginLeft: heart.x,
          opacity: heartMotion.interpolate({ inputRange: [0, .1 + index * .04, .65, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateX: heartMotion.interpolate({ inputRange: [0, 1], outputRange: [0, heart.x * .52] }) },
            { translateY: heartMotion.interpolate({ inputRange: [0, 1], outputRange: [0, -heart.y] }) },
          ],
        }]}><Icon name="heart" size={heart.size} color={heart.color} /></Animated.View>)}
      {fed && <View pointerEvents="none" accessibilityLiveRegion="polite" style={local.snackBubble}>
        <View aria-hidden style={local.snackTail} />
        <Icon name="heart" color={colors.roseInk} size={17} />
        <Text variant="label" tone="roseInk" style={local.snackText}>{snack === 'bundles' ? bunchGreeting : 'Knusper, knusper! Danke!'}</Text>
      </View>}
    </MeadowScene>
    <Card tint="peach">
      <View style={styles.between}>
        <CarrotArt size={50} />
        <Text variant="label" style={styles.flex}>{garden.carrots === 1 ? '1 Karotte' : `${garden.carrots} Karotten`}</Text>
      </View>
      <Button label="Eine Karotte füttern" icon="heart" tone="secondary" disabled={!garden.carrots || busy} onPress={() => feed('carrots')} />
      <Text variant="small" tone="muted">Eine Karotte pro neuer erledigter Aufgabe. Für die erste Blüte des Tages gibt es zwei dazu.</Text>
    </Card>
    <Card tint="rose">
      <View style={styles.between}>
        <CarrotBundleArt />
        <Text variant="label" style={styles.flex}>{garden.bundles === 1 ? '1 Rüeblibündel' : `${garden.bundles} Rüeblibündel`}</Text>
      </View>
      <Button label="Ein Rüeblibündel füttern" icon="heart" disabled={!garden.bundles || busy} onPress={() => feed('bundles')} />
      <Text variant="small" tone="muted">Für je fünf aktive Fokusminuten sammelst du ein ganzes Bündel.</Text>
    </Card>
    <View style={styles.section}>
      <Text variant="label">{garden.blooms.length === 1 ? '1 Tagesblume auf deiner Wiese' : `${garden.blooms.length} Tagesblumen auf deiner Wiese`}</Text>
      {!garden.blooms.length && <Text tone="muted" variant="small">Deine erste Blume wächst auf dieser Wiese, wenn du mindestens vier Aufgaben und alles für heute Geplante erledigt hast.</Text>}
      {lastPage > 0 && <View style={styles.wrap}>
        <Button tone="secondary" label="Neuere Blumen" disabled={page === 0} onPress={() => setPage(page - 1)} />
        <Button tone="secondary" label="Ältere Blumen" disabled={page === lastPage} onPress={() => setPage(page + 1)} />
      </View>}
    </View>
    {settings.faith && <LinkCard tint="lavender" icon="book-open" title="I need a verse" detail="Verse nach Gefühl"
      onPress={() => open({ name: 'verses' })} />}
    <Button tone="secondary" icon="edit-3" label="Ziegli gestalten" onPress={() => open({ name: 'customize' })} />
  </Screen>;
}

function MeadowScene({ settings, flowers, children, chewing }: { settings: Settings; flowers: Day[]; children: ReactNode; chewing: boolean }) {
  return <View style={[local.meadow, { backgroundColor: goatBackdrops[settings.backdrop] }]}>
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={local.sun} />
      <View style={local.cloud} /><View style={[local.cloud, local.cloudRight]} />
      <View style={[local.hill, local.leftHill]} /><View style={[local.hill, local.rightHill]} />
      <View style={local.foreground} />
      {flowers.map((day, index) => <View key={day} style={{ position: 'absolute',
        left: `${4 + (index % 8) * 11.55 + (index >= 8 ? 2 : 0)}%`, bottom: index < 8 ? 12 : 40 }}>
        <FlowerArt day={day} ratio={1} size={index < 8 ? 24 : 19} />
      </View>)}
    </View>
    <View style={local.meadowGoat}><Goat settings={settings} size={202} animate scene chewing={chewing} /></View>
    {children}
  </View>;
}

const local = StyleSheet.create({
  home: { borderColor: '#DBCCD7', gap: 8 },
  grow: { flexGrow: 1 },
  conversation: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stackedConversation: { flexDirection: 'column', alignItems: 'stretch' },
  homeGoat: { alignSelf: 'center', justifyContent: 'center', alignItems: 'center', minWidth: 48, minHeight: 48 },
  bubble: { flex: 1, minWidth: 0, padding: 13, gap: 5, backgroundColor: colors.paper, borderRadius: 18 },
  stackedBubble: { flex: 0 },
  tail: { position: 'absolute', backgroundColor: colors.paper, width: 17, height: 17, left: -7, top: '49%',
    transform: [{ rotate: '45deg' }] },
  stackedTail: { top: -6, left: '49%' },
  center: { textAlign: 'center' },
  flowerCard: { borderColor: '#E9D883' },
  flowerArt: { width: 86, alignItems: 'center', justifyContent: 'center' },
  water: { position: 'absolute', right: -1, top: 19 },
  sprinkle: { position: 'absolute', right: -4, top: 0 },
  meadow: { height: 277, borderRadius: 27, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  sun: { position: 'absolute', right: 26, top: 21, width: 59, height: 59, borderRadius: 50, backgroundColor: '#FFE394' },
  cloud: { position: 'absolute', left: '9%', top: 38, width: 74, height: 21, borderRadius: 17, backgroundColor: '#FFFFFFA6' },
  cloudRight: { left: '66%', top: 85, width: 65, height: 16 },
  hill: { position: 'absolute', width: '81%', height: 124, bottom: 23, borderRadius: 180 },
  leftHill: { left: '-19%', backgroundColor: '#B0D7A0', transform: [{ rotate: '7deg' }] },
  rightHill: { right: '-16%', backgroundColor: '#C1E3AB', transform: [{ rotate: '-8deg' }] },
  foreground: { position: 'absolute', height: 84, bottom: -18, left: '-12%', right: '-12%', borderRadius: 70,
    backgroundColor: '#A3CE8E' },
  meadowGoat: { marginBottom: 43 },
  flyingCarrot: { position: 'absolute', alignSelf: 'center', bottom: 113 },
  floatingHeart: { position: 'absolute', top: 105, alignSelf: 'center' },
  snackBubble: { position: 'absolute', top: 11, alignSelf: 'center', maxWidth: '90%', borderRadius: 17,
    backgroundColor: '#FFF4F8', paddingHorizontal: 12, paddingVertical: 8, gap: 7, flexDirection: 'row', alignItems: 'center' },
  snackTail: { position: 'absolute', bottom: -4, left: '47%', width: 12, height: 12, backgroundColor: '#FFF4F8',
    transform: [{ rotate: '45deg' }] },
  snackText: { flexShrink: 1 },
});
