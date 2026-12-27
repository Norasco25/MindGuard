import React, { useState } from 'react'
import { Text, View, Pressable } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { Card, Action, s, soft, blue, mist, ink, mint } from '../ui'
import {
  day,
  calendar,
  Entry,
  Journal,
  noon,
  score,
  suggest,
  titles,
} from '../domain/journal'
type Range = { logs: Journal; today: string }
const measures = {
  Wellbeing: score,
  Mood: (e: Entry) => e.mood,
  Stress: (e: Entry) => e.stress,
  Energy: (e: Entry) => e.energy,
  Quality: (e: Entry) => e.quality,
  Sleep: (e: Entry) => e.sleepHours,
  Steps: (e: Entry) => e.steps,
  Screen: (e: Entry) => e.screenHours,
}
type Measure = keyof typeof measures
const format = (date: string) =>
  noon(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
function Week({
  logs,
  today,
  metric = 'Wellbeing',
}: Range & { metric?: Measure }) {
  const week = calendar(today, 7)
  const values = week.map((k) => (logs[k] ? measures[metric](logs[k]) : null))
  const valid = values.filter((v) => v !== null)
  const unit = ['Sleep', 'Screen'].includes(metric)
    ? ' h'
    : metric === 'Steps'
      ? ' steps'
      : metric === 'Wellbeing'
        ? '/100'
        : '/5'
  const scale = Math.max(
    ...valid,
    unit === '/5' ? 5 : unit === '/100' ? 100 : unit === ' h' ? 10 : 8000,
  )
  const mean = valid.length
    ? Math.round((valid.reduce((a, b) => a + b, 0) * 10) / valid.length) / 10
    : null
  return (
    <Card>
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <Text style={s.h}>{metric}</Text>
        <Text style={s.small}>
          {format(week[0])} – {format(today)}
        </Text>
      </View>
      <Text style={s.body}>
        {mean === null
          ? 'No check-ins this week'
          : `${mean}${unit} average · ${valid.length} of 7 days`}
      </Text>
      <View style={{ flexDirection: 'row' }}>
        {week.map((k, i) => {
          const v = values[i]
          return (
            <View
              key={k}
              accessible
              accessibilityLabel={
                format(k) + ' ' + (v === null ? 'no entry' : v + unit)
              }
              style={{ flex: 1, alignItems: 'center', gap: 7 }}
            >
              <Text adjustsFontSizeToFit numberOfLines={1} style={s.small}>
                {v === null ? '–' : v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}
              </Text>
              <View
                style={{
                  height: 76,
                  width: '57%',
                  borderRadius: 10,
                  backgroundColor: mist,
                  justifyContent: 'flex-end',
                }}
              >
                <View
                  style={{
                    height: v === null ? 0 : Math.max(2, (76 * v) / scale),
                    borderRadius: 10,
                    backgroundColor: i === 6 ? mint : '#78ABE2',
                  }}
                />
              </View>
              <Text style={[s.small, { color: i === 6 ? mint : ink }]}>
                {'SMTWTFS'[noon(k).getDay()]}
              </Text>
            </View>
          )
        })}
      </View>
    </Card>
  )
}
export function Home({
  logs,
  today,
  check,
  care,
}: Range & { check: () => void; care: () => void }) {
  const current = logs[today]
  const latest = calendar(today, 7)
    .reverse()
    .map((d) => logs[d])
    .find(Boolean)
  const advice = latest && suggest(latest, logs)
  return (
    <>
      <Text style={s.title}>Your day</Text>
      <Card color={soft}>
        <View style={s.row}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={s.label}>
              {noon(today)
                .toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })
                .toUpperCase()}
            </Text>
            <Text style={s.h}>
              {current ? 'Check-in complete' : 'Time for a check-in'}
            </Text>
            <Text style={s.body}>
              {current
                ? `Wellbeing · ${score(current)}/100`
                : 'Take a minute to notice how you feel.'}
            </Text>
          </View>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#F8FCFF',
            }}
          >
            <Feather
              name={current ? 'check-circle' : 'sunrise'}
              size={40}
              color={blue}
            />
          </View>
        </View>
        <Action
          label={current ? 'Edit today’s check-in' : 'Start check-in'}
          icon={current ? 'edit-3' : 'plus-circle'}
          go={check}
        />
      </Card>
      <Card color={advice?.path === 'urgent' ? '#FDE8DF' : '#DDF3ED'}>
        <Text style={[s.label, { color: mint }]}>
          SUGGESTED CARE
          {latest ? '  ·  ' + format(latest.date).toUpperCase() : ''}
        </Text>
        <Text style={s.h}>{titles[advice?.path ?? 'reset']}</Text>
        {advice && <Text style={s.small}>Why you’re seeing this</Text>}
        <Text style={s.body}>
          {advice?.why ??
            'Try a short guided pause. A recent check-in will help tailor this suggestion.'}
        </Text>
        <Action
          light
          label={
            advice?.path === 'urgent'
              ? 'Get support now'
              : 'Explore care options'
          }
          go={care}
        />
      </Card>
      <Week logs={logs} today={today} />
      <Text style={s.small}>
        This is a reflection tool, not a clinical assessment.
      </Text>
    </>
  )
}
export function History({ logs, today }: Range) {
  const [metric, pick] = useState<Measure>('Mood')
  const [end, page] = useState(today)
  const [selected, select] = useState('')
  const dates = Object.keys(logs).sort().reverse()
  const week = calendar(end, 7)
  return (
    <>
      <Text style={s.title}>History</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {(Object.keys(measures) as Measure[]).map((m) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: m === metric }}
            key={m}
            onPress={() => pick(m)}
            style={{
              borderRadius: 22,
              padding: 13,
              backgroundColor: metric === m ? blue : 'white',
            }}
          >
            <Text style={[s.small, { color: metric === m ? 'white' : ink }]}>
              {m}
            </Text>
          </Pressable>
        ))}
      </View>
      <Week logs={logs} today={end} metric={metric} />
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Action
            disabled={!dates.some((d) => d < week[0])}
            label="Earlier"
            go={() => page(calendar(end, 8)[0])}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Action
            disabled={end === today}
            label="Later"
            go={() =>
              page(day(7, noon(end)) > today ? today : day(7, noon(end)))
            }
          />
        </View>
      </View>
      <Text style={s.h}>Daily logs</Text>
      {week
        .slice()
        .reverse()
        .filter((k) => logs[k])
        .map((k) => {
          const e = logs[k],
            advice = suggest(e, logs)
          return (
            <Card key={k}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: selected === k }}
                onPress={() => select(k === selected ? '' : k)}
                style={s.row}
              >
                <View style={{ flex: 1, gap: 5 }}>
                  <Text style={s.h}>
                    {format(k)}, {k.slice(0, 4)} · {score(e)}/100
                  </Text>
                  <Text style={s.body}>{titles[advice.path]}</Text>
                </View>
                <Feather
                  name={selected === k ? 'chevron-up' : 'chevron-down'}
                  color={blue}
                  size={22}
                />
              </Pressable>
              {selected === k && (
                <>
                  <Text style={s.body}>{advice.why}</Text>
                  <Text style={s.body}>
                    Energy {e.energy}/5 · Sleep quality {e.quality}/5
                  </Text>
                  <Text style={s.body}>
                    {e.sleepHours} h sleep · {e.steps} steps · {e.screenHours} h
                    screen
                  </Text>
                  <Text style={s.body}>
                    Mood {e.mood}/5 · Stress {e.stress}/5
                  </Text>
                  {!!e.notes && <Text style={s.body}>{e.notes}</Text>}
                </>
              )}
            </Card>
          )
        })}
      {!week.some((k) => logs[k]) && (
        <Text style={s.body}>No entries for these dates.</Text>
      )}
    </>
  )
}
