import { Backup } from './src/screens/Backup'
import { configured } from './src/storage/cloud'
import React, { useEffect, useState, useRef } from 'react'
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
  AppState,
  BackHandler,
  Modal,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import Feather from '@expo/vector-icons/Feather'
import { Action, blue, mist, s, ink } from './src/ui'
import {
  calendar,
  day,
  Entry,
  Journal,
  Profile,
  suggest,
} from './src/domain/journal'
import { seed } from './src/domain/demo'
import { restore, saveEntry, saveProfile, erase } from './src/storage/vault'
import { Setup } from './src/screens/Setup'
import { CheckIn } from './src/screens/CheckIn'
import { Home, History } from './src/screens/Overview'
import { Care, Urgent } from './src/screens/Care'

const tabs = {
  Home: 'home',
  'Check-in': 'edit',
  History: 'bar-chart-2',
  Care: 'heart',
} as const
type Page = keyof typeof tabs | 'Preferences' | 'Backup'
function JournalApp() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [personal, store] = useState<Journal>({})
  const [demo, simulate] = useState<Journal>({})
  const [today, date] = useState(day())
  const [page, go] = useState<Page>('Home')
  const [urgent, show] = useState(false)
  const [loading, load] = useState(true)
  const [failed, fail] = useState(false)
  const [busy, lock] = useState(false)
  const pending = useRef(false)
  async function init() {
    load(true)
    try {
      const saved = await restore()
      store(saved.personal)
      setProfile(saved.profile)
      if (saved.profile?.demo) simulate(seed(day(), saved.profile))
      fail(false)
    } catch {
      fail(true)
    } finally {
      load(false)
    }
  }
  useEffect(() => {
    init()
    const refresh = () => date(day())
    const timer = setInterval(refresh, 30000)
    const resume = AppState.addEventListener('change', refresh)
    return () => {
      clearInterval(timer)
      resume.remove()
    }
  }, [])
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page === 'Home' || !profile) return false
      go('Home')
      return true
    })
    return () => back.remove()
  }, [page, profile])
  async function persist(task: () => Promise<void>) {
    if (pending.current) return
    pending.current = true
    lock(true)
    try {
      await task()
      go('Home')
    } catch {
      Alert.alert(
        'Storage unavailable',
        'Could not finish saving changes. Please try again.',
      )
    } finally {
      pending.current = false
      lock(false)
    }
  }
  function configure(p: Profile) {
    persist(async () => {
      await saveProfile(p)
      if (p.demo && !profile?.demo) simulate(seed(day(), p))
      setProfile(p)
    })
  }
  function record(e: Entry) {
    if (e.date !== day()) {
      date(day())
      Alert.alert(
        'A new day started',
        'Please check the date and enter today’s ratings.',
      )
      return
    }
    persist(async () => {
      await saveEntry(e)
      const update = e.source === 'demo' ? simulate : store
      update((logs) => ({ ...logs, [e.date]: e }))
    })
  }
  function remove() {
    Alert.alert(
      'Delete all MindGuard records?',
      'All personal entries and preferences will be permanently removed.',
      [
        { text: 'Cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            persist(async () => {
              await erase()
              store({})
              simulate({})
              setProfile(null)
            }),
        },
      ],
    )
  }
  const logs = profile?.demo ? demo : personal
  const latest = calendar(today, 7)
    .reverse()
    .map((k) => logs[k])
    .find(Boolean)
  function content() {
    if (loading) return <ActivityIndicator />
    if (failed)
      return (
        <>
          <Text style={s.body}>Couldn’t read your encrypted records.</Text>
          <Action label="Retry" go={init} />
        </>
      )
    if (!profile || page === 'Preferences')
      return (
        <>
          <Setup profile={profile} save={configure} remove={remove} />
          {configured && profile && !profile.demo && (
            <Action label="Firebase backup" go={() => go('Backup')} />
          )}
        </>
      )
    switch (page) {
      case 'Backup':
        return <Backup logs={personal} today={today} />
      case 'Home':
        return (
          <Home
            today={today}
            logs={logs}
            check={() => go('Check-in')}
            care={() => go('Care')}
          />
        )
      case 'History':
        return <History today={today} logs={logs} />
      case 'Care':
        return <Care path={latest ? suggest(latest, logs).path : 'reset'} />
      case 'Check-in':
        return (
          <CheckIn
            key={today}
            profile={profile}
            today={today}
            existing={logs[today]}
            save={record}
          />
        )
    }
  }
  return (
    <SafeAreaView style={{ backgroundColor: mist, flex: 1 }}>
      <StatusBar barStyle="dark-content" />
      <View style={[s.row, { paddingHorizontal: 18, minHeight: 62 }]}>
        <Feather name="shield" color={blue} size={24} />
        <Text style={[s.h, { flex: 1 }]}>MindGuard</Text>
        <Pressable
          accessibilityRole="button"
          style={{ paddingVertical: 14 }}
          onPress={() => show(true)}
        >
          <Text style={{ fontWeight: '700', color: '#943E35' }}>
            Urgent help
          </Text>
        </Pressable>
        {profile && (
          <Pressable
            accessibilityLabel="Preferences"
            accessibilityRole="button"
            style={{ padding: 10 }}
            onPress={() => go('Preferences')}
          >
            <Feather name="settings" size={22} color={ink} />
          </Pressable>
        )}
      </View>
      {profile?.demo && (
        <Text
          style={[
            s.small,
            { backgroundColor: '#D6E9FA', textAlign: 'center', padding: 6 },
          ]}
        >
          Demo mode · Sample records only
        </Text>
      )}
      <ScrollView
        key={page + !!profile}
        pointerEvents={busy ? 'none' : 'auto'}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          s.stack,
          {
            padding: 18,
            paddingBottom: 42,
            maxWidth: 620,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
      >
        {content()}
      </ScrollView>
      {busy && <ActivityIndicator />}
      {profile && (
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: 'white',
            paddingVertical: 8,
          }}
        >
          {(Object.keys(tabs) as (keyof typeof tabs)[]).map((tab) => {
            const active = page === tab,
              color = active ? blue : '#536A80'
            return (
              <Pressable
                key={tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => go(tab)}
                style={{ flex: 1, alignItems: 'center', gap: 4 }}
              >
                <View
                  style={{
                    paddingVertical: 5,
                    paddingHorizontal: 17,
                    borderRadius: 18,
                    backgroundColor: active ? '#DEEEFF' : 'white',
                  }}
                >
                  <Feather name={tabs[tab]} size={23} color={color} />
                </View>
                <Text style={[s.small, { color }]}>{tab}</Text>
              </Pressable>
            )
          })}
        </View>
      )}
      <Modal visible={urgent} onRequestClose={() => show(false)}>
        <SafeAreaView>
          <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
            <Urgent />
            <Action light label="Close" go={() => show(false)} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  )
}
export default function App() {
  return (
    <SafeAreaProvider>
      <JournalApp />
    </SafeAreaProvider>
  )
}
