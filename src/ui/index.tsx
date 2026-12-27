import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Switch,
} from 'react-native'
import Feather from '@expo/vector-icons/Feather'

export const ink = '#163654',
  blue = '#2059A0',
  mint = '#107267',
  mist = '#EDF5FC',
  soft = '#DCECFB'
export const s = StyleSheet.create({
  title: {
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '700',
    color: ink,
    letterSpacing: -0.8,
  },
  h: { fontSize: 20, fontWeight: '700', color: ink, letterSpacing: -0.4 },
  body: { color: '#425F77', fontSize: 16, lineHeight: 23 },
  small: { color: '#46627C', fontSize: 13, fontWeight: '600' },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5, color: blue },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stack: { gap: 14 },
  card: { borderRadius: 24, padding: 19, gap: 12, backgroundColor: 'white' },
  input: {
    minHeight: 50,
    padding: 12,
    borderRadius: 14,
    backgroundColor: mist,
    fontSize: 17,
    color: ink,
    borderWidth: 1,
    borderColor: '#BCD3E8',
  },
})
export function Card({
  children,
  color = 'white',
}: React.PropsWithChildren<{ color?: string }>) {
  return <View style={[s.card, { backgroundColor: color }]}>{children}</View>
}
export function Action({
  label,
  go,
  light = false,
  disabled = false,
  icon,
}: {
  label: string
  go: () => void
  light?: boolean
  disabled?: boolean
  icon?: React.ComponentProps<typeof Feather>['name']
}) {
  const color = light ? blue : 'white'
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={go}
      style={({ pressed }) => [
        s.row,
        {
          minHeight: 50,
          borderRadius: 16,
          backgroundColor: light ? mist : blue,
          justifyContent: 'center',
          padding: 12,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
      ]}
    >
      {icon && <Feather name={icon} size={19} color={color} />}
      <Text
        style={{
          color,
          fontSize: 16,
          fontWeight: '700',
          flexShrink: 1,
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}
export function Field({
  label,
  value,
  change,
}: {
  label: string
  value: string
  change: (v: string) => void
}) {
  return (
    <View style={{ gap: 6, flex: 1 }}>
      <Text style={s.small}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        style={s.input}
        keyboardType="decimal-pad"
        value={value}
        onChangeText={(v) => change(v.replace(',', '.'))}
      />
    </View>
  )
}
export function Toggle({
  label,
  on,
  set,
}: {
  label: string
  on: boolean
  set: (v: boolean) => void
}) {
  return (
    <View style={s.row}>
      <Text style={[s.body, { flex: 1, color: ink, fontWeight: '600' }]}>
        {label}
      </Text>
      <Switch
        accessibilityLabel={label}
        value={on}
        onValueChange={set}
        trackColor={{ true: blue }}
      />
    </View>
  )
}
