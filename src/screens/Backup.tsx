import React, { useState } from 'react'
import { Alert, Text, TextInput } from 'react-native'
import { Action, Card, s, Toggle } from '../ui'
import { backup } from '../storage/cloud'
import { Journal } from '../domain/journal'
import { History } from './Overview'

export function Backup({ logs, today }: { logs: Journal; today: string }) {
  const [email, address] = useState('')
  const [password, secret] = useState('')
  const [create, register] = useState(false)
  const [busy, lock] = useState(false)
  const [snapshot, view] = useState<Journal>()
  const disabled = busy || !email.trim() || password.length < 6
  async function run(action: Parameters<typeof backup>[0]) {
    lock(true)
    try {
      const journal = await backup(action, email, password, create, logs)
      view(journal)
      if (!journal)
        Alert.alert(action === 'save' ? 'Backup saved' : 'Backup deleted')
      register(false)
    } catch {
      Alert.alert(
        'Couldn’t finish',
        'Check your connection, credentials, Firebase setup and backup size.',
      )
    } finally {
      lock(false)
      secret('')
    }
  }
  return (
    <>
      <Card>
        <Text style={s.h}>Firebase backup</Text>
        <Text style={s.body}>
          Save a copy of all personal logs, including notes and safety
          responses, to the configured Firebase project. Project administrators
          may access them. Local deletion leaves this copy intact. Sign in for
          each action.
        </Text>
        <Toggle
          label="Create account on first save"
          on={create}
          set={register}
        />
        <TextInput
          style={s.input}
          accessibilityLabel="Email"
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={address}
        />
        <TextInput
          style={s.input}
          accessibilityLabel="Password"
          placeholder="Password (6+ characters)"
          value={password}
          secureTextEntry
          onChangeText={secret}
        />
        <Action
          label={busy ? 'Working…' : 'Save backup'}
          disabled={disabled || !Object.keys(logs).length}
          go={() =>
            Alert.alert(
              'Upload private logs?',
              'This replaces the entire cloud copy for this account.',
              [
                { text: 'Cancel' },
                { text: 'Upload', onPress: () => run('save') },
              ],
            )
          }
        />
        {!create && (
          <>
            <Action
              light
              label="View cloud history"
              disabled={disabled}
              go={() => run('read')}
            />
            <Action
              light
              label="Delete cloud backup"
              disabled={disabled}
              go={() =>
                Alert.alert(
                  'Permanently delete cloud logs?',
                  'Your local entries and account will remain.',
                  [
                    { text: 'Cancel' },
                    { text: 'Delete', onPress: () => run('delete') },
                  ],
                )
              }
            />
          </>
        )}
      </Card>
      {snapshot && (
        <>
          <Text style={s.label}>CLOUD COPY · READ ONLY</Text>
          <History logs={snapshot} today={today} />
        </>
      )}
    </>
  )
}
