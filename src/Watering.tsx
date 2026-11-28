import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { CarrotBundleArt, FlowerArt } from './GardenArt';
import { useReducedMotion } from './motion';
import type { WateringEvent } from './store';
import { Icon, Text, colors, styles } from './ui';

export function Watering({ activity, onFinish, reducedMotion }: {
  activity: WateringEvent; onFinish: () => void; reducedMotion: boolean;
}) {
  const reduce = useReducedMotion(reducedMotion);
  const [motion] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const timeout = setTimeout(onFinish, 2350);
    return () => clearTimeout(timeout);
  }, [onFinish]);
  useEffect(() => {
    if (reduce) return;
    const pour = Animated.timing(motion, { toValue: 1, duration: 1600, useNativeDriver: true });
    pour.start();
    return () => pour.stop();
  }, [motion, reduce]);

  return <View pointerEvents="none" style={local.popup} accessibilityLiveRegion="polite">
    <View style={local.art}>
      <FlowerArt size={68} day={activity.day} ratio={activity.ratio} />
      <Animated.View aria-hidden style={[local.can, { transform: [{ rotate: reduce ? '27deg' :
        motion.interpolate({ inputRange: [0, .18, .56, .78, 1], outputRange: ['0deg', '27deg', '27deg', '0deg', '0deg'] }) }] }]}>
        <View style={local.handle} /><View style={local.spout} /><View style={local.canBody} /><View style={local.nozzle} />
      </Animated.View>
      {!reduce && [0, 1, 2, 3].map((drop) => {
        const delay = drop * .11;
        return <Animated.View key={drop} aria-hidden style={[local.drop, {
          right: 7 + drop * 5,
          opacity: motion.interpolate({ inputRange: [0, delay + .01, delay + .08, delay + .4, delay + .46, 1], outputRange: [0, 0, 1, 1, 0, 0] }),
          transform: [{ translateY: motion.interpolate({ inputRange: [delay, delay + .43], outputRange: [-13, 46], extrapolate: 'clamp' }) }],
        }]} />;
      })}
    </View>
    <View style={styles.flex}>
      <Text variant="label">{activity.bloom ? 'Deine Blume wurde gepflanzt!' : 'Tagesblume gegossen'}</Text>
      <Text variant="small" tone="muted">{activity.bloom ? 'Schau auf Zieglis Wiese vorbei.' : 'Sie wächst mit jeder erledigten Aufgabe.'}</Text>
    </View>
  </View>;
}

export function BundleCelebration({ count, onFinish, reducedMotion }: {
  count: number; onFinish: () => void; reducedMotion: boolean;
}) {
  const reduce = useReducedMotion(reducedMotion);
  const [motion] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const timer = setTimeout(onFinish, 3400);
    if (reduce) return () => clearTimeout(timer);
    const animation = Animated.timing(motion, { toValue: 1, duration: 900, useNativeDriver: true });
    animation.start();
    return () => { animation.stop(); clearTimeout(timer); };
  }, [motion, onFinish, reduce]);
  return <View pointerEvents="none" accessibilityLiveRegion="polite" style={[local.popup, { backgroundColor: colors.butter }]}>
    <Animated.View style={{ transform: [{ scale: reduce ? 1 : motion.interpolate({
      inputRange: [0, .45, .7, 1], outputRange: [.55, 1.17, .93, 1],
    }) }] }}>
      <CarrotBundleArt size={68} />
      <View style={{ position: 'absolute', right: 0, top: 0 }}><Icon name="star" color="#A95A22" size={18} /></View>
    </Animated.View>
    <View style={styles.flex}>
      <Text variant="label">{count === 1 ? 'Ein Rüeblibündel verdient!' : `${count} Rüeblibündel verdient!`}</Text>
      <Text variant="small">Ziegli wartet auf der Wiese.</Text>
    </View>
  </View>;
}

const local = StyleSheet.create({
  popup: { position: 'absolute', bottom: 58, left: 16, right: 16, maxWidth: 470, alignSelf: 'center',
    backgroundColor: colors.sky, borderColor: '#AADCF0', borderWidth: 1, borderRadius: 21,
    flexDirection: 'row', alignItems: 'center', gap: 11, padding: 12, elevation: 4 },
  art: { width: 73, height: 69, alignItems: 'center', justifyContent: 'flex-end' },
  can: { position: 'absolute', top: 1, right: -4, width: 34, height: 26 },
  handle: { position: 'absolute', top: 5, right: 0, width: 12, height: 14, borderWidth: 3, borderColor: '#2580A8', borderRadius: 7 },
  canBody: { position: 'absolute', top: 5, left: 9, width: 19, height: 18, borderRadius: 7, backgroundColor: '#2188B1' },
  spout: { position: 'absolute', top: 13, left: 0, width: 14, height: 5, backgroundColor: '#2580A8', transform: [{ rotate: '29deg' }] },
  nozzle: { position: 'absolute', top: 9, left: 0, width: 4, height: 8, borderRadius: 2, backgroundColor: '#166287' },
  drop: { position: 'absolute', top: 23, width: 5, height: 7, borderRadius: 5, backgroundColor: '#51B9E5' },
});
