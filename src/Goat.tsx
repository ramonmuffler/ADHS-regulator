import { useEffect, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { Blossom } from './GardenArt';
import { GoatWardrobe } from './GoatWardrobe';
import type { Settings } from './model';
import { useReducedMotion } from './motion';

const goats = {
  vanilla: require('../assets/goat-vanilla.png'),
  caramel: require('../assets/goat-caramel.png'),
  grey: require('../assets/goat-grey.png'),
};
export const goatBackdrops = { lavender: '#EADBFA', mint: '#DBEDE0', peach: '#FCE5D4',
  sky: '#DCEFFF', butter: '#FFF0B7', rose: '#FADDE7' };
const accents = {
  violet: ['#8B63B8', '#724F9B'], raspberry: ['#D65786', '#AF3B6E'], fern: ['#559675', '#38775D'],
  sunshine: ['#E7AC4C', '#BB7F30'], blue: ['#6A9CD2', '#4777B0'],
};

export function Goat({ settings, size = 116, animate = false, decorative = false, scene = false, chewing = false }: {
  settings: Settings; size?: number; animate?: boolean; decorative?: boolean; scene?: boolean; chewing?: boolean;
}) {
  const reduced = useReducedMotion(settings.reduceMotion);
  const [offset] = useState(() => new Animated.Value(0));
  const [nibble] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!animate || reduced) {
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
  }, [animate, offset, reduced]);
  useEffect(() => {
    nibble.setValue(0);
    if (!chewing || reduced) return;
    const bounce = Animated.loop(Animated.sequence([
      Animated.timing(nibble, { toValue: 1, duration: 145, useNativeDriver: true }),
      Animated.timing(nibble, { toValue: 0, duration: 167, useNativeDriver: true }),
    ]), { iterations: 5 });
    bounce.start();
    return () => bounce.stop();
  }, [chewing, nibble, reduced]);
  const [accent, shade] = accents[settings.accent];
  return <View accessible={!decorative} accessibilityRole="image" accessibilityLabel={settings.goatName}
    accessibilityElementsHidden={decorative} importantForAccessibility={decorative ? 'no-hide-descendants' : 'yes'}
    style={{ width: size, height: size, borderRadius: size * 0.42, backgroundColor: scene ? 'transparent' : goatBackdrops[settings.backdrop] }}>
    <Animated.View style={{ height: size, width: size, transform: [{ translateY: offset },
      { translateY: nibble.interpolate({ inputRange: [0, 1], outputRange: [0, -size * .025] }) }] }}>
      <Image source={goats[settings.fur]} style={{ width: size, height: size }} />
      <GoatWardrobe outfit={settings.outfit} size={size} accent={accent} shade={shade} />
      {settings.outfit === 'scarf' && <>
        <View style={[style.scarf, { top: size * 0.632, left: size * 0.318, width: size * 0.36, height: size * 0.074, backgroundColor: accent }]} />
        <View style={[style.tail, { top: size * 0.66, left: size * 0.604, width: size * 0.077, height: size * 0.14, backgroundColor: shade }]} />
      </>}
      {settings.outfit === 'bow' && <View style={{ position: 'absolute', flexDirection: 'row',
        top: size * 0.64, left: size * 0.37 }}>
        <View style={[style.bow, { width: size * 0.14, height: size * 0.082, backgroundColor: accent }]} />
        <View style={[style.bow, { width: size * 0.14, height: size * 0.082, backgroundColor: shade, transform: [{ rotate: '20deg' }] }]} />
      </View>}
      {settings.outfit === 'bandana' && <View style={{ position: 'absolute', top: size * .63, left: size * .37,
        borderLeftWidth: size * .15, borderRightWidth: size * .15, borderTopWidth: size * .19,
        borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: accent }} />}
      {settings.outfit === 'sweater' && <View style={{ position: 'absolute', top: size * .66, left: size * .32,
        width: size * .36, height: size * .17, borderRadius: size * .08, backgroundColor: accent, borderBottomWidth: size * .032,
        borderBottomColor: shade }} />}
      {settings.accessory === 'flower' && <View style={{ position: 'absolute', left: size * .665, top: size * .29 }}>
        <Blossom size={size * .16} petal={accent} shadow={shade} center="#FFF1A6" />
      </View>}
      {settings.accessory === 'crown' && [0, 1, 2].map((index) => <View key={index} style={{
        position: 'absolute', left: size * (.33 + index * .12), top: size * (index === 1 ? .22 : .26),
      }}><Blossom size={size * .14} petal={index === 1 ? '#F6ABC1' : accent}
        shadow={index === 1 ? '#DC729A' : shade} center="#FFF4AD" /></View>)}
      {settings.accessory === 'glasses' && <>
        <View style={{ position: 'absolute', left: size * .437, top: size * .404, width: size * .116,
          height: size * .022, backgroundColor: shade }} />
        {[.328, .573].map((left) => <View key={left} style={{ position: 'absolute', left: size * left, top: size * .355,
          width: size * .127, height: size * .127, borderRadius: size, borderWidth: Math.max(1, size * .022),
          borderColor: shade, backgroundColor: '#FFFFFF24' }} />)}
      </>}
      {settings.accessory === 'beret' && <View style={[style.beret, { top: size * .202, left: size * .28,
        width: size * .42, height: size * .12, borderRadius: size, backgroundColor: accent, borderBottomColor: shade,
        borderBottomWidth: size * .025 }]} />}
      {chewing && !reduced && <Animated.View aria-hidden style={{
        position: 'absolute', top: size * .524, left: size * .476, width: size * .048, height: size * .036,
        borderRadius: size, backgroundColor: '#5D3446', borderBottomColor: '#F38F9D', borderBottomWidth: size * .009,
        opacity: nibble, transform: [{ scaleY: nibble }],
      }} />}
    </Animated.View>
  </View>;
}

const style = StyleSheet.create({
  scarf: { position: 'absolute', borderRadius: 10, transform: [{ rotate: '-5deg' }] },
  tail: { position: 'absolute', borderRadius: 5, transform: [{ rotate: '-20deg' }] },
  bow: { borderRadius: 5, transform: [{ rotate: '-20deg' }] },
  beret: { position: 'absolute', transform: [{ rotate: '-13deg' }] },
});
