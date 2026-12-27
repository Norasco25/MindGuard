import React, { useState } from 'react'
import { Text, View } from 'react-native'
import { Action, Card, Field, Toggle, s, soft } from '../ui'
import { Profile, defaults, preferences } from '../domain/journal'
export function Setup({
  profile,
  save,
  remove,
}: {
  profile: Profile | null
  save: (p: Profile) => void
  remove: () => void
}) {
  const goals = profile ?? defaults
  const [sleep, setSleep] = useState(String(goals.sleepGoal))
  const [steps, setSteps] = useState(String(goals.stepGoal))
  const [demo, setDemo] = useState(profile?.demo ?? true)
  const [consent, setConsent] = useState(!!profile)
  const parsed = preferences.safeParse({
    demo,
    sleepGoal: Number(sleep),
    stepGoal: Number(steps),
    consentedAt: profile?.consentedAt ?? new Date().toISOString(),
  })
  return (
    <>
      <Text style={s.title}>
        {profile ? 'Preferences' : 'Start with your routine'}
      </Text>
      <Card color={soft}>
        <Toggle label="Demo mode" on={demo} set={setDemo} />
        <Text style={s.body}>
          {demo
            ? 'Explore 14 sample days, including a simulated safety alert. Demo changes reset on restart.'
            : 'Enter sleep, steps and screen time yourself. No wearable or device permissions needed.'}
        </Text>
      </Card>
      <Card>
        <Text style={s.h}>Your daily targets</Text>
        <Text style={s.body}>
          Choose realistic targets for your routine. Changes apply to new
          check-ins.
        </Text>
        <View style={s.row}>
          <Field label="Sleep (hours)" value={sleep} change={setSleep} />
          <Field label="Steps" value={steps} change={setSteps} />
        </View>
        {!parsed.success && (
          <Text style={s.body}>Use 4–12 hours and 500–30,000 whole steps.</Text>
        )}
      </Card>
      <Card>
        <Text style={s.h}>Your privacy</Text>
        <Text style={s.body}>
          MindGuard saves your preferences and personal check-ins encrypted on
          this device. No automatic sharing or monitoring. Optional cloud
          backups must be deleted separately. Delete them in Preferences at any
          time. Suggestions are for reflection only.
        </Text>
        {!profile && (
          <Toggle
            label="I agree to local tracking"
            on={consent}
            set={setConsent}
          />
        )}
      </Card>
      <Action
        label={profile ? 'Save preferences' : 'Continue'}
        disabled={!consent || !parsed.success}
        go={() => parsed.success && save(parsed.data)}
      />
      {profile && (
        <Action
          light
          label="Withdraw consent and delete local records"
          go={remove}
        />
      )}
    </>
  )
}
