import { useState } from 'react';
import { useAudioPlayer } from 'expo-audio';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useApp } from './context';
import { Goat, goatBackdrops } from './Goat';
import { InfoButton } from './Help';
import { GoatPreferences } from './Preferences';
import { Button, Card, Screen, Text, colors, styles } from './ui';

export function CustomizeScreen() {
  const { data, changeSettings } = useApp();
  const { height } = useWindowDimensions();
  const [wave, setWave] = useState(false);
  const settings = data.settings;
  const chime = useAudioPlayer(require('../assets/goat-wave.wav'));

  function waveToGoat() {
    setWave((current) => !current);
    if (settings.sound) void chime.seekTo(0).then(() => chime.play()).catch(() => {});
  }
  return <View style={local.screen}>
    <View style={local.previewFrame}>
      <View style={styles.between}>
        <Text variant="section" accessibilityRole="header" style={styles.flex}>Ziegli gestalten</Text>
        <InfoButton topic="customize" />
      </View>
      <Card style={[local.preview, { backgroundColor: goatBackdrops[settings.backdrop] }]}>
        <Goat settings={settings} size={height < 650 ? 100 : 126} scene animate mood={wave ? 'excited' : 'curious'} />
        <Button label="Ziegli winken" tone="quiet" icon="heart" onPress={waveToGoat} />
      </Card>
    </View>
    <Screen>
      <Card><GoatPreferences settings={settings} change={changeSettings} /></Card>
    </Screen>
  </View>;
}

const local = StyleSheet.create({
  screen: { flex: 1 },
  previewFrame: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 18, paddingTop: 8, gap: 9,
    backgroundColor: colors.bg, borderBottomWidth: 1, borderBottomColor: colors.stroke, paddingBottom: 10 },
  preview: { alignItems: 'center', justifyContent: 'center', padding: 3 },
});
