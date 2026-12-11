import type { ReactNode } from 'react';
import { Linking, Pressable } from 'react-native';

export function BibleLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return <Pressable accessibilityRole="link" accessibilityLabel={label} onPress={() => void Linking.openURL(href).catch(() => {})}>
    {children}
  </Pressable>;
}
