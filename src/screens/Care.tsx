import React, { useState } from 'react'
import { Text, Linking, Alert } from 'react-native'
import { Action, Card, s, soft } from '../ui'
import { titles } from '../domain/journal'

async function open(url: string) {
  try {
    await Linking.openURL(url)
  } catch {
    Alert.alert('Could not open this link', url)
  }
}
export function Urgent() {
  return (
    <Card color="#FDE8DF">
      <Text style={s.h}>Immediate support</Text>
      <Text style={s.body}>
        If you’re in immediate danger, call local emergency services now. If
        possible, stay with someone you trust. In the US or Canada, call or text
        988 for crisis support.
      </Text>
      <Action
        label="Call 988 • US & Canada"
        icon="phone"
        go={() => open('tel:988')}
      />
      <Action
        light
        label="Find a local helpline"
        go={() => open('https://findahelpline.com/')}
      />
    </Card>
  )
}
const prompts = [
  'Rest your feet on the floor. Notice where they meet the ground.',
  'Look around and name three things you can see.',
  'Listen for two sounds, near or far.',
  'Notice one sensation, like the fabric of your sleeve.',
  'Take a moment to notice how you feel now.',
]
export function Care({ path }: { path: keyof typeof titles }) {
  const [step, next] = useState(0)
  const grounding = (
    <Card color={soft}>
      <Text style={s.label}>GROUNDING {step + 1} / 5</Text>
      <Text style={s.h}>{prompts[step]}</Text>
      <Action
        label={step === 4 ? 'Repeat exercise' : 'Next'}
        go={() => next((step + 1) % 5)}
      />
    </Card>
  )
  return (
    <>
      <Text style={s.title}>Care options</Text>
      {path === 'urgent' && <Urgent />}
      {path === 'reset' && grounding}
      <Card>
        <Text style={s.h}>
          {path === 'peer' ? titles.peer : titles.professional}
        </Text>
        <Text style={s.body}>
          {path === 'peer'
            ? 'Try sending a friend a simple message. “Could we take a walk today? I could use some company.”'
            : 'Contact your primary care clinic or campus counseling office. Ask for the next available appointment and mention recent changes in sleep or mood.'}
        </Text>
        <Action
          light
          label="Find care in the US"
          go={() => open('https://findtreatment.gov/')}
        />
        <Action
          light
          label="Explore peer support"
          go={() => open('https://www.7cups.com/')}
        />
      </Card>
      {path !== 'reset' && grounding}
      {path !== 'urgent' && <Urgent />}
    </>
  )
}
