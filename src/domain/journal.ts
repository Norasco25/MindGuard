import { z } from 'zod'

export function day(offset = 0, date = new Date()) {
  const local = new Date(date)
  local.setHours(12, 0, 0, 0)
  local.setDate(local.getDate() + offset)
  return [
    local.getFullYear(),
    String(local.getMonth() + 1).padStart(2, '0'),
    String(local.getDate()).padStart(2, '0'),
  ].join('-')
}
export const noon = (key: string) => new Date(key + 'T12:00:00')
export const calendar = (end: string, count: number) =>
  Array.from({ length: count }, (_, i) => day(i - count + 1, noon(end)))
const rating = z.int().min(1).max(5)
export const baseline = z.object({
  sleepGoal: z.number().min(4).max(12),
  stepGoal: z.int().min(500).max(30000),
})
export const preferences = baseline.extend({
  demo: z.boolean(),
  consentedAt: z.iso.datetime(),
})
export type Profile = z.infer<typeof preferences>
export const entry = baseline.extend({
  date: z.iso.date(),
  source: z.enum(['manual', 'demo']),
  sleepHours: z.number().min(0).max(24),
  steps: z.int().min(0).max(150000),
  screenHours: z.number().min(0).max(24),
  mood: rating,
  stress: rating,
  quality: rating,
  energy: rating,
  notes: z.string().max(240),
  unsafe: z.boolean(),
})
export type Entry = z.infer<typeof entry>
export type Journal = Record<string, Entry>
export const defaults = { sleepGoal: 8, stepGoal: 7000 }
export const titles = {
  urgent: 'Get immediate support',
  professional: 'Plan a professional check-in',
  peer: 'Talk with someone you trust',
  reset: 'Take a grounding break',
}

export function score(e: Entry) {
  const survey = e.mood + e.quality + e.energy + 6 - e.stress - 4
  return Math.round(
    5 * survey +
      10 * Math.min(1, e.sleepHours / e.sleepGoal) +
      6 * Math.min(1, e.steps / e.stepGoal) +
      Math.max(0, 4 - Math.max(0, e.screenHours - 3)),
  )
}
export function suggest(e: Entry, logs: Journal) {
  const points = score(e)
  const previous = logs[day(-1, noon(e.date))]
  const short = (night: Entry) => night.sleepHours < night.sleepGoal - 1
  if (e.unsafe)
    return {
      path: 'urgent',
      why: 'You said you might not be safe. Please reach out now.',
    } as const
  if (e.stress >= 4 && previous && short(previous) && short(e))
    return {
      path: 'professional',
      why: `You logged ${previous.sleepHours} and ${e.sleepHours} hours of sleep on consecutive nights, both below target. Stress was ${e.stress}/5.`,
    } as const
  const why = `Mood ${e.mood}/5, stress ${e.stress}/5 and ${e.sleepHours} hours of sleep contributed to a wellbeing score of ${points}/100.`
  if (points < 40 || e.mood === 1) return { path: 'professional', why } as const
  if (points < 65 || e.stress >= 4) return { path: 'peer', why } as const
  return { path: 'reset', why } as const
}
