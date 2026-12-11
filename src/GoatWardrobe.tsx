import { View } from 'react-native';
import { Blossom } from './GardenArt';
import type { Settings } from './model';

export function GoatWardrobe({ outfit, size, accent, shade }: {
  outfit: Settings['outfit']; size: number; accent: string; shade: string;
}) {
  const shape = (left: number, top: number, width: number, height: number, backgroundColor: string, radius = .04) => ({
    position: 'absolute' as const, left: size * left, top: size * top, width: size * width, height: size * height,
    borderRadius: size * radius, backgroundColor,
  });
  switch (outfit) {
    case 'dungarees':
      return <>
        <View style={shape(.344, .63, .072, .15, shade)} />
        <View style={shape(.584, .63, .072, .15, shade)} />
        <View style={shape(.325, .726, .35, .117, accent, .056)} />
        <View style={shape(.416, .677, .168, .125, accent)} />
        <View style={shape(.463, .74, .074, .052, '#F8D5A8', .018)} />
      </>;
    case 'raincoat':
      return <>
        <View style={shape(.271, .617, .458, .228, '#F9CA5D', .088)} />
        <View style={shape(.371, .616, .258, .043, accent, .022)} />
        <View style={shape(.492, .666, .016, .166, '#B46E24', .006)} />
        {[.694, .746, .796].map((top) => <View key={top} style={shape(.525, top, .029, .029, '#FFF6C7', .02)} />)}
      </>;
    case 'floral':
      return <>
        <View style={shape(.367, .631, .266, .117, shade)} />
        <View style={shape(.274, .708, .452, .14, accent, .07)} />
        {[.315, .455, .595].map((left, index) => <View key={left}
          style={shape(left, index === 1 ? .73 : .749, .09, .09, 'transparent')}>
          <Blossom size={size * .09} petal="#FFD5E2" shadow="#E875A0" center="#FFF4A1" petals={5} />
        </View>)}
      </>;
    case 'cape':
      return <>
        <View style={[shape(.259, .649, .149, .178, shade, .052), { transform: [{ rotate: '23deg' }] }]} />
        <View style={[shape(.592, .649, .149, .178, shade, .052), { transform: [{ rotate: '-23deg' }] }]} />
        <View style={shape(.335, .628, .33, .075, accent)} />
        <View style={[shape(.468, .641, .064, .064, '#FFDE83', .013), { transform: [{ rotate: '45deg' }] }]} />
      </>;
    case 'pirate':
      return <>
        <View style={shape(.303, .634, .394, .192, '#FFFAEC', .058)} />
        {[.679, .728, .777].map((top) => <View key={top} style={shape(.319, top, .362, .024, accent, .012)} />)}
        <View style={[shape(.39, .64, .2, .063, '#D95D6F'), { transform: [{ rotate: '-12deg' }] }]} />
      </>;
    case 'gardenApron':
    case 'vest':
      return <>
        <View style={shape(.32, .64, .36, .22, outfit === 'vest' ? shade : accent, .08)} />
        <View style={shape(.42, .73, .16, .082, outfit === 'vest' ? accent : '#FFF0B5', .035)} />
        <View style={shape(.35, .65, .3, .025, '#FFF0B5', .015)} />
      </>;
    case 'cardigan':
      return <>
        <View style={shape(.282, .622, .436, .218, accent, .066)} />
        <View style={shape(.457, .636, .086, .194, '#FBE2CD', .015)} />
        {[.67, .731, .792].map((top) => <View key={top} style={shape(.48, top, .04, .03, shade, .02)} />)}
        <View style={shape(.31, .733, .107, .051, shade, .015)} />
        <View style={shape(.583, .733, .107, .051, shade, .015)} />
      </>;
    default:
      return null;
  }
}
