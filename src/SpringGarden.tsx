import { View } from 'react-native';
import { FlowerArt } from './GardenArt';
export function SpringGarden({ day, filled }: { day: string; reduced: boolean; filled?: boolean }) {
  return <View pointerEvents="none" aria-hidden style={{ flex: filled ? 1 : undefined, alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#DFE9CA' }}>
    {[36, 56, 46].map(size => <FlowerArt key={size} size={size} day={day} ratio={1} />)}
  </View>;
}
