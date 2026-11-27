import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View } from 'react-native';
import type { Settings } from './model';

const goats = {
  vanilla: require('../assets/goat-vanilla.png'),
  caramel: require('../assets/goat-caramel.png'),
  grey: require('../assets/goat-grey.png'),
};
const backgrounds = { lavender: '#E7D7F5', mint: '#DBEDE0', peach: '#F7E1D6' };

export function Goat({ settings, size = 116, animate = false, decorative = false }: {
  settings: Settings; size?: number; animate?: boolean; decorative?: boolean;
}) {
  const [systemReduced, setSystemReduced] = useState(true);
  const [offset] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (mounted) setSystemReduced(value); }, () => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReduced);
    return () => { mounted = false; subscription.remove(); };
  }, []);
  useEffect(() => {
    if (!animate || settings.reduceMotion || systemReduced) {
      offset.setValue(0);
      return;
    }
    const drift = Animated.loop(Animated.sequence([
      Animated.timing(offset, { toValue: -3, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(offset, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.delay(4800),
    ]));
    drift.start();
    return () => drift.stop();
  }, [animate, offset, settings.reduceMotion, systemReduced]);
  return <View accessible={!decorative} accessibilityRole="image" accessibilityLabel={settings.goatName}
    accessibilityElementsHidden={decorative} importantForAccessibility={decorative ? 'no-hide-descendants' : 'yes'}
    style={{ width: size, height: size, borderRadius: size * 0.42, backgroundColor: backgrounds[settings.backdrop] }}>
    <Animated.View style={{ height: size, width: size, transform: [{ translateY: offset }] }}>
      <Image source={goats[settings.fur]} style={{ width: size, height: size }} />
      {settings.outfit === 'scarf' && <>
        <View style={[style.scarf, { top: size * 0.632, left: size * 0.318, width: size * 0.36, height: size * 0.074 }]} />
        <View style={[style.tail, { top: size * 0.66, left: size * 0.604, width: size * 0.077, height: size * 0.14 }]} />
      </>}
      {settings.outfit === 'bow' && <View style={{ position: 'absolute', flexDirection: 'row',
        top: size * 0.64, left: size * 0.37 }}>
        <View style={[style.bow, { width: size * 0.14, height: size * 0.082 }]} />
        <View style={[style.bow, { width: size * 0.14, height: size * 0.082, transform: [{ rotate: '20deg' }] }]} />
      </View>}
    </Animated.View>
  </View>;
}

const style = StyleSheet.create({
  scarf: { position: 'absolute', backgroundColor: '#8B63B8', borderRadius: 10, transform: [{ rotate: '-5deg' }] },
  tail: { position: 'absolute', backgroundColor: '#724F9B', borderRadius: 5, transform: [{ rotate: '-20deg' }] },
  bow: { backgroundColor: '#9E587F', borderRadius: 5, transform: [{ rotate: '-20deg' }] },
});
