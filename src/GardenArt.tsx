import { StyleSheet, View } from 'react-native';
import { flowerForDay } from './garden-progress';
import type { Day } from './model';

export function Blossom({ size, petals = 6, petal, shadow, center, angle = 0 }: {
  size: number; petals?: number; petal: string; shadow: string; center: string; angle?: number;
}) {
  const petalSize = size * 0.36;
  return <View style={{ width: size, height: size }} pointerEvents="none" aria-hidden>
    {Array.from({ length: petals }, (_, index) => {
      const phase = index * 360 / petals + angle;
      const radians = phase * Math.PI / 180;
      return <View key={index} style={{ position: 'absolute', width: petalSize, height: petalSize,
        borderRadius: petalSize / 2, backgroundColor: index % 2 ? petal : shadow,
        top: (size - petalSize) / 2 + Math.sin(radians) * size * 0.29,
        left: (size - petalSize) / 2 + Math.cos(radians) * size * 0.29,
      }} />;
    })}
    <View style={{ position: 'absolute', left: size * 0.34, top: size * 0.34, width: size * 0.32,
      height: size * 0.32, borderRadius: size, backgroundColor: center }} />
  </View>;
}

export function FlowerArt({ day, ratio, size = 104 }: { day: Day; ratio: number; size?: number }) {
  const flower = flowerForDay(day);
  const height = size * (0.24 + Math.max(0, Math.min(1, ratio)) * 0.36);
  const bloomSize = size * (ratio === 1 ? 0.57 : 0.20 + ratio * 0.25);
  return <View aria-hidden pointerEvents="none" style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
    <View style={{ position: 'absolute', bottom: 1, width: size * 0.72, height: size * 0.16,
      borderRadius: size, backgroundColor: '#E2BF9D' }} />
    <View style={{ position: 'absolute', bottom: size * 0.08, width: size * 0.057, height,
      borderRadius: size, backgroundColor: '#488565' }} />
    <View style={[art.leaf, { bottom: size * (0.12 + ratio * 0.16), width: size * .25, height: size * .115, left: size * .27 }]} />
    {ratio > 0 && <View style={[art.rightLeaf, { bottom: size * (0.14 + ratio * 0.24), width: size * .25,
      height: size * .11, right: size * .27 }]} />}
    <View style={{ position: 'absolute', bottom: height + size * .035 - bloomSize * .38 }}>
      {ratio === 1 ? <Blossom size={bloomSize} {...flower} /> :
        <View style={{ width: bloomSize, height: bloomSize * .79, borderRadius: bloomSize,
          backgroundColor: ratio > 0 ? flower.petal : '#76A981', borderColor: ratio > 0 ? flower.shadow : '#5A9464',
          borderBottomWidth: Math.max(1, size * 0.024) }} />}
    </View>
  </View>;
}

export function CarrotArt({ size = 54 }: { size?: number }) {
  const unit = size / 54;
  return <View aria-hidden pointerEvents="none" style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <View style={{ width: 30 * unit, height: 47 * unit, transform: [{ rotate: '19deg' }] }}>
      {[-25, 5, 32].map((angle, index) => <View key={angle} style={{ position: 'absolute', left: (6 + index * 6) * unit,
        top: (index === 1 ? 0 : 3) * unit, width: 7 * unit, height: 15 * unit, borderRadius: 8 * unit,
        backgroundColor: index === 1 ? '#469369' : '#6CB583', transform: [{ rotate: `${angle}deg` }] }} />)}
      <View style={{ position: 'absolute', top: 11 * unit, left: 1 * unit, width: 28 * unit, height: 34 * unit,
        backgroundColor: '#FFA56A', borderBottomColor: '#E77D4D', borderBottomWidth: 3 * unit,
        borderTopLeftRadius: 15 * unit, borderTopRightRadius: 15 * unit, borderBottomLeftRadius: 20 * unit, borderBottomRightRadius: 20 * unit }}>
        {[7, 17].map((x) => <View key={x} style={{ position: 'absolute', top: 9 * unit, left: x * unit,
          width: 3.7 * unit, height: 4.2 * unit, borderRadius: 2.4 * unit, backgroundColor: '#633D3A' }} />)}
        {[4, 20].map((x) => <View key={x} style={{ position: 'absolute', top: 14 * unit, left: x * unit,
          width: 4 * unit, height: 2.7 * unit, borderRadius: 2 * unit, backgroundColor: '#F36F8E' }} />)}
        <View style={{ position: 'absolute', top: 13 * unit, left: 12 * unit, width: 5 * unit, height: 4 * unit,
          borderWidth: 1.3 * unit, borderTopWidth: 0, borderColor: '#633D3A', borderBottomLeftRadius: 3 * unit,
          borderBottomRightRadius: 3 * unit }} />
      </View>
    </View>
  </View>;
}

export function CarrotBundleArt({ size = 62 }: { size?: number }) {
  return <View aria-hidden pointerEvents="none" style={{ width: size, height: size }}>
    {[-31, -5, 21].map((angle, index) => <View key={angle} style={{ position: 'absolute',
      top: size * (index === 1 ? 0 : .09), left: size * (.03 + index * .21), transform: [{ rotate: `${angle}deg` }] }}>
      <CarrotArt size={size * .56} />
    </View>)}
    <View style={{ position: 'absolute', top: size * .41, left: size * .23, width: size * .55,
      height: size * .09, borderRadius: size, backgroundColor: '#AD3979', transform: [{ rotate: '7deg' }] }} />
    {[-29, 39].map((angle) => <View key={angle} style={{ position: 'absolute', top: size * .38,
      left: size * (angle < 0 ? .42 : .52), width: size * .16, height: size * .115, borderRadius: size,
      backgroundColor: '#F274AC', transform: [{ rotate: `${angle}deg` }] }} />)}
  </View>;
}

const art = StyleSheet.create({
  leaf: { position: 'absolute', borderTopLeftRadius: 30, borderBottomRightRadius: 30, backgroundColor: '#65A777',
    transform: [{ rotate: '24deg' }] },
  rightLeaf: { position: 'absolute', borderTopRightRadius: 30, borderBottomLeftRadius: 30, backgroundColor: '#82BC83',
    transform: [{ rotate: '-24deg' }] },
});
