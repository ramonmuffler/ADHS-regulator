import Feather from '@expo/vector-icons/Feather';
import { createContext, useContext, type ComponentProps, type ReactNode, type Ref } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text as NativeText, TextInput, View,
  type ScrollViewInstance, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import type { Settings } from './model';
import { weekdays } from './model';

export const colors = {
  bg: '#F8F3E6', paper: '#FFFCF4', ink: '#282B22', muted: '#5A5B4D', purple: '#344F39',
  dark: '#293D30', stroke: '#C7C3AE', lavender: '#EEE5F4', lightPurple: '#F5EFF7',
  lilacInk: '#53425C', mint: '#DFE9CA', mintInk: '#334C35', peach: '#F3D9C9',
  rose: '#F2D9DE', roseInk: '#78374B', butter: '#F5E6AA', sky: '#E0ECED',
  focus: '#7C3F53', warning: '#85520C', error: '#863826',
} as const;
export const design = {
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 36 },
  radius: { small: 4, control: 6, panel: 10 },
  duration: { press: 130, transition: 240 },
  breakpoint: { desktop: 1024 },
  layer: { overlay: 3 },
} as const;
export type IconName = ComponentProps<typeof Feather>['name'];
const Appearance = createContext<Pick<Settings, 'font' | 'contrast'>>({ font: 'normal', contrast: false });
export const AppearanceProvider = Appearance.Provider;

export function Icon({ name, color = colors.purple, size = 20 }: { name: IconName; color?: string; size?: number }) {
  return <Feather name={name} size={size} color={color} accessibilityElementsHidden importantForAccessibility="no" />;
}

const sizes = { title: 42, hero: 42, section: 24, label: 16, body: 16, small: 14, caption: 12, timer: 65 };
type Variant = keyof typeof sizes;

export function Text({ variant = 'body', tone = 'ink', style, ...props }: TextProps &
  { variant?: Variant; tone?: keyof typeof colors }) {
  const { font, contrast } = useContext(Appearance);
  const scale = font === 'xl' ? 1.28 : font === 'large' ? 1.13 : 1;
  const size = Math.round(sizes[variant] * scale);
  const bold = ['title', 'section', 'label', 'caption', 'timer'].includes(variant);
  const lineHeight = Math.ceil(size * (variant === 'hero' || variant === 'title' ? 1.15 : 1.35));
  const color = contrast && tone === 'muted' ? colors.ink : colors[tone];
  return <NativeText {...props} style={[
    { color, fontSize: size, lineHeight, fontWeight: bold ? '700' : '400' },
    (['hero', 'title', 'section'].includes(variant) ? styles.editorial : styles.bodyFont), variant === 'caption' && styles.caption,
    variant === 'timer' && styles.timer, style,
  ]} />;
}

export function Screen({ children, title, subtitle, right, scrollRef, wide = false }: {
  children: ReactNode; title?: string; subtitle?: string; right?: ReactNode; scrollRef?: Ref<ScrollViewInstance>; wide?: boolean;
}) {
  return <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" style={styles.scroll} contentContainerStyle={[styles.content, !wide && { maxWidth: 780 }]}>
    {title && <View style={styles.heading}>
      <View style={styles.flex}><Text variant="title" accessibilityRole="header">{title}</Text>
        {subtitle && <Text tone="muted">{subtitle}</Text>}</View>
      {right}
    </View>}
    {children}
  </ScrollView>;
}

type CardTint = 'paper' | 'mint' | 'lavender' | 'peach' | 'dark' | 'lightPurple' | 'rose' | 'butter' | 'sky';

export function Card({ children, style, tint = 'paper' }: { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: CardTint }) {
  const { contrast } = useContext(Appearance);
  return <View style={[styles.card, { backgroundColor: colors[tint] },
    contrast && tint !== 'dark' && { borderColor: colors.muted }, style]}>{children}</View>;
}

export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <View style={styles.section}>
    <View style={styles.between}>
      <Text variant="section" accessibilityRole="header" style={styles.flex}>{title}</Text>
      {action}
    </View>
    {children}
  </View>;
}

export function Button({ label, onPress, icon, tone = 'primary', disabled, style, accessibilityLabel }: {
  label: string; onPress: () => void; icon?: IconName; tone?: 'primary' | 'secondary' | 'quiet' | 'light' | 'danger';
  disabled?: boolean; style?: StyleProp<ViewStyle>; accessibilityLabel?: string;
}) {
  const strong = tone === 'primary';
  const tint = strong ? 'paper' : tone === 'danger' ? 'ink' : 'purple';
  const { contrast } = useContext(Appearance);
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
    accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, buttonColors[tone], contrast && tone === 'secondary' && { borderColor: colors.purple },
      style, pressed && styles.pressed, disabled && styles.disabled]}>
    {icon && <Icon name={icon} color={colors[tint]} size={18} />}
    <Text variant="label" tone={tint} style={styles.buttonLabel}>{label}</Text>
  </Pressable>;
}
const buttonColors = StyleSheet.create({
  primary: { backgroundColor: colors.purple, borderColor: colors.purple },
  secondary: { backgroundColor: colors.paper, borderColor: colors.stroke },
  quiet: { backgroundColor: 'transparent', borderColor: 'transparent' },
  light: { backgroundColor: colors.lavender, borderColor: colors.lavender },
  danger: { backgroundColor: colors.peach, borderColor: colors.peach },
});

export function IconButton({ name, label, onPress, style }: { name: IconName; label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => [styles.iconButton, style, pressed && styles.pressed]}>
    <Icon name={name} />
  </Pressable>;
}

export function Chip({ label, selected, onPress, accessibilityLabel }: {
  label: string; onPress: () => void; selected: boolean; accessibilityLabel?: string;
}) {
  const { contrast } = useContext(Appearance);
  const webState = Platform.OS === 'web' ? { 'aria-pressed': selected } : {};
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
    accessibilityState={{ selected }} {...webState} onPress={onPress}
    style={({ pressed }) => [styles.chip, contrast && { borderColor: colors.muted },
      selected && styles.chipSelected, pressed && styles.pressed]}>
    {selected && <Icon name="check" color={colors.paper} size={14} />}
    <Text variant="small" tone={selected ? 'paper' : 'ink'}>{label}</Text>
  </Pressable>;
}

export function Field({ label, style, optional, ...props }: TextInputProps & { label: string; optional?: boolean }) {
  const { font, contrast } = useContext(Appearance);
  return <View style={styles.field}>
    <Text variant="label">{label}{optional ? ' (optional)' : ''}</Text>
    <TextInput accessibilityLabel={label} placeholderTextColor={colors.muted}
      style={[styles.input, { fontSize: font === 'xl' ? 21 : font === 'large' ? 18 : 16 },
        contrast && { borderColor: colors.muted }, props.multiline && styles.multiline, style]} {...props} />
  </View>;
}

export function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (value: boolean) => void; hint?: string }) {
  const webColors = Platform.OS === 'web' ? { activeThumbColor: colors.paper } : {};
  return <View style={styles.between}>
    <View style={styles.flex}>
      <Text variant="label">{label}</Text>
      {hint && <Text variant="small" tone="muted">{hint}</Text>}
    </View>
    <View style={styles.switch}>
      <Switch accessibilityLabel={label} accessibilityHint={hint} value={value} onValueChange={onChange} hitSlop={10}
        trackColor={{ false: '#9A8EAA', true: colors.purple }} thumbColor={colors.paper} {...webColors} />
    </View>
  </View>;
}

export function CheckRow({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={onPress}
    style={({ pressed }) => [styles.checkRow, pressed && styles.pressed]}>
    <View style={[styles.check, checked && styles.checkDone]}>{checked && <Icon name="check" color={colors.paper} size={15} />}</View>
    <Text variant="label" style={styles.flex}>{label}</Text>
  </Pressable>;
}

export function ChoiceRow({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ checked }} onPress={onPress}
    style={({ pressed }) => [styles.checkRow, pressed && styles.pressed]}>
    <View style={[styles.check, { borderRadius: 12 }, checked && styles.checkDone]}>
      {checked && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.paper }} />}
    </View>
    <Text variant="label" style={styles.flex}>{label}</Text>
  </Pressable>;
}

export function Days({ value, onChange }: { value: number[]; onChange: (days: number[]) => void }) {
  return <View style={styles.wrap}>{weekdays.map((day) => <Chip key={day.id} label={day.name} accessibilityLabel={day.full}
    selected={value.includes(day.id)} onPress={() => onChange(value.includes(day.id)
      ? value.filter((id) => id !== day.id) : [...value, day.id])} />)}</View>;
}

type TileTint = 'lavender' | 'mint' | 'peach' | 'rose' | 'butter' | 'sky';

export function SymbolTile({ icon, tint = 'lavender' }: { icon: IconName; tint?: TileTint }) {
  return <View style={[styles.symbol, { backgroundColor: colors[tint] }]}><Icon name={icon}
    color={tint === 'mint' ? colors.mintInk : colors.purple} /></View>;
}

export function LinkCard({ icon, title, detail, onPress, tint }: { icon: IconName; title: string; detail?: string;
  onPress: () => void; tint?: TileTint }) {
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={detail ? `${title}, ${detail}` : title}
    style={({ pressed }) => pressed && styles.pressed}>
    <View style={[styles.between, styles.linkRow]}>
      <SymbolTile icon={icon} tint={tint} />
      <View style={styles.flex}><Text variant="label">{title}</Text>
        {detail && <Text variant="small" tone="muted">{detail}</Text>}</View>
      <Icon name="chevron-right" size={18} />
    </View>
  </Pressable>;
}

export function Progress({ value, label, color = colors.purple, track = colors.lavender }: {
  value: number; label: string; color?: string; track?: string;
}) {
  const percent = Math.min(100, Math.max(0, Math.round(value * 100)));
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label}
    accessibilityValue={{ min: 0, max: 100, now: percent }} style={[styles.progress, { backgroundColor: track }]}>
    <View style={{ backgroundColor: color, width: `${percent}%`, height: '100%', borderRadius: design.radius.small }} />
  </View>;
}

export function Message({ children }: { children: ReactNode }) {
  return <Text variant="small" tone="muted" accessibilityLiveRegion="polite">{children}</Text>;
}

export function confirmAction(title: string, detail: string, label: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${detail}`)) onConfirm();
    return;
  }
  Alert.alert(title, detail, [
    { text: 'Abbrechen', style: 'cancel' },
    { text: label, style: 'destructive', onPress: onConfirm },
  ]);
}

export const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 36, gap: design.spacing.lg, width: '100%', maxWidth: 1120, alignSelf: 'center' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  section: { gap: 9 },
  flex: { flex: 1, minWidth: 0, gap: 3 },
  card: { gap: 12, borderRadius: design.radius.panel, borderWidth: 1, borderColor: colors.stroke, padding: 15 },
  between: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { minHeight: 48, paddingVertical: 10, paddingHorizontal: 14, borderRadius: design.radius.control, borderWidth: 1,
    flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' },
  buttonLabel: { textAlign: 'center', flexShrink: 1 },
  iconButton: { width: 48, height: 48, borderRadius: design.radius.control, borderColor: colors.stroke, borderWidth: 1,
    backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 48, paddingVertical: 8, paddingHorizontal: 12, borderRadius: design.radius.control, backgroundColor: colors.paper,
    borderWidth: 1, borderColor: colors.stroke, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 5 },
  chipSelected: { backgroundColor: colors.purple, borderColor: colors.purple },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.5 },
  field: { gap: 7 },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.stroke, borderRadius: design.radius.control, backgroundColor: colors.paper,
    color: colors.ink, fontFamily: Platform.OS === 'web' ? 'DM Sans, system-ui, sans-serif' : undefined, paddingHorizontal: 13, paddingVertical: 9 },
  multiline: { minHeight: 98, textAlignVertical: 'top' },
  linkRow: { minHeight: 58, borderBottomWidth: 1, borderColor: colors.stroke, paddingVertical: 8, paddingHorizontal: 5 },
  checkRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 11, paddingVertical: 5 },
  check: { width: 24, height: 24, borderRadius: design.radius.small, backgroundColor: colors.paper, borderColor: colors.muted,
    borderWidth: 1.3, alignItems: 'center', justifyContent: 'center' },
  checkDone: { backgroundColor: colors.purple, borderColor: colors.purple },
  symbol: { width: 44, height: 44, borderRadius: design.radius.control, alignItems: 'center', justifyContent: 'center' },
  progress: { height: 7, borderRadius: design.radius.small, overflow: 'hidden' },
  switch: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  editorial: { fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', web: 'Fraunces, Georgia, serif' }), letterSpacing: -0.8 },
  bodyFont: { fontFamily: Platform.OS === 'web' ? 'DM Sans, system-ui, sans-serif' : undefined },
  caption: { letterSpacing: 1 },
  timer: { fontVariant: ['tabular-nums'], letterSpacing: -2, textAlign: 'center' },
});

export const centered: TextStyle = { textAlign: 'center' };
