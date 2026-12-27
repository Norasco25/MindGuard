import React, { useState } from 'react'
import { Text, View, Pressable, TextInput } from 'react-native'
import { Action, Card, Field, s, blue, mist, ink } from '../ui'
import { entry, Entry, Profile } from '../domain/journal'
import { Urgent } from './Care'
const questions = {
  mood: ['Mood', 'Very low', 'Great'],
  stress: ['Stress', 'Low', 'Very high'],
  quality: ['Sleep quality', 'Poor', 'Restful'],
  energy: ['Energy', 'Drained', 'Full'],
}
type Metric = keyof typeof questions
const metrics = Object.keys(questions) as Metric[]
function Rating({
  metric,
  current,
  choose,
}: {
  metric: Metric
  current?: number
  choose: (v: number) => void
}) {
  const [label, min, max] = questions[metric]
  return (
    <View style={{ gap: 7 }}>
      <Text style={[s.h, { fontSize: 17 }]}>{label}</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            accessibilityRole="radio"
            accessibilityState={{ checked: n === current }}
            accessibilityLabel={label + ' ' + n + ' of 5'}
            onPress={() => choose(n)}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 48,
              backgroundColor: current === n ? blue : mist,
              borderRadius: 14,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: current === n ? 'white' : ink,
              }}
            >
              {n}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <Text style={s.small}>{min}</Text>
        <Text style={s.small}>{max}</Text>
      </View>
    </View>
  )
}
export function CheckIn({
  profile,
  today,
  existing,
  save,
}: {
  profile: Profile
  today: string
  existing?: Entry
  save: (e: Entry) => void
}) {
  const [answers, set] = useState<Partial<Entry>>(existing ?? {})
  const [sleep, hours] = useState(
    String(existing?.sleepHours ?? (profile.demo ? 7.5 : '')),
  )
  const [steps, count] = useState(
    String(existing?.steps ?? (profile.demo ? 6340 : '')),
  )
  const [screen, time] = useState(
    String(existing?.screenHours ?? (profile.demo ? 3.5 : '')),
  )
  const [error, warn] = useState('')
  function submit() {
    if (metrics.some((k) => !answers[k]) || answers.unsafe === undefined)
      return warn('Choose all four ratings and answer the safety question.')
    const parsed = entry.safeParse({
      sleepGoal: profile.sleepGoal,
      stepGoal: profile.stepGoal,
      notes: '',
      ...answers,
      date: today,
      source: profile.demo ? 'demo' : 'manual',
      sleepHours: Number(sleep),
      steps: Number(steps),
      screenHours: Number(screen),
    })
    if (!parsed.success || ![sleep, steps, screen].every((v) => v.trim()))
      return warn(
        'Enter sleep and screen time from 0 to 24 hours and a whole step count from 0 to 150,000.',
      )
    save(parsed.data)
  }
  return (
    <>
      <Text style={s.title}>How are you today?</Text>
      <Card>
        {metrics.map((k) => (
          <Rating
            key={k}
            metric={k}
            current={answers[k]}
            choose={(n) => set({ ...answers, [k]: n })}
          />
        ))}
      </Card>
      <Card>
        <Text style={s.h}>
          Do you feel at risk of hurting yourself or unable to stay safe right
          now?
        </Text>
        <View style={s.row}>
          {[true, false].map((v) => (
            <View key={String(v)} style={{ flex: 1 }}>
              <Action
                label={v ? 'Yes' : 'No'}
                light={answers.unsafe !== v}
                go={() => set({ ...answers, unsafe: v })}
              />
            </View>
          ))}
        </View>
        <Text style={s.body}>No one is alerted automatically.</Text>
      </Card>
      {answers.unsafe && <Urgent />}
      <Card>
        <Text style={s.h}>
          {profile.demo ? 'Simulated signals' : 'Your daily signals'}
        </Text>
        <Text style={s.body}>
          Use last night’s sleep and today’s totals so far. You can update these
          later.
        </Text>
        <View style={s.row}>
          <Field label="Sleep (h)" value={sleep} change={hours} />
          <Field label="Screen (h)" value={screen} change={time} />
        </View>
        <View style={s.row}>
          <Field label="Steps" value={steps} change={count} />
        </View>
        <Text style={s.small}>Notes • optional, private and unread</Text>
        <TextInput
          multiline
          accessibilityLabel="Notes"
          maxLength={240}
          style={[s.input, { minHeight: 84, textAlignVertical: 'top' }]}
          value={answers.notes ?? ''}
          onChangeText={(notes) => set({ ...answers, notes })}
          placeholder="What stood out today?"
          placeholderTextColor="#58718A"
        />
      </Card>
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: '#952C23' }}>
          {error}
        </Text>
      )}
      <Action
        label={existing ? 'Update check-in' : 'Save check-in'}
        go={submit}
      />
    </>
  )
}
