import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { TAP_TARGET } from '@/theme';

interface Props {
  label: string;
  onPress: () => void;
  background: string;
  color: string;
  style?: StyleProp<ViewStyle>;
  /** Outline style (transparent background, coloured border). */
  outline?: boolean;
}

/** A large, high-contrast button that's easy to hit while moving. */
export function BigButton({ label, onPress, background, color, style, outline }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        outline
          ? { borderColor: background, borderWidth: 3 }
          : { backgroundColor: background },
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      <Text style={[styles.label, { color: outline ? background : color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TAP_TARGET,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  label: { fontSize: 24, fontWeight: '800', letterSpacing: 0.5 },
});
