import { calendar, entry, Profile, Journal } from './journal'

const samples = [
  [7.5, 8200, 3, 4, 2, 4, 4],
  [8, 9450, 2, 5, 1, 5, 4],
  [6, 5100, 5, 3, 4, 3, 3],
  [5.5, 3400, 6, 2, 4, 2, 2],
  [5, 2200, 7, 1, 5, 1, 1],
  [7, 4600, 4, 3, 3, 3, 3],
  [8, 8300, 2, 4, 2, 4, 4],
  [8.5, 10120, 2, 5, 2, 4, 5],
  [7, 6200, 4, 4, 3, 4, 3],
  [6, 4500, 6, 3, 4, 2, 3],
  [5.5, 3920, 7, 2, 5, 2, 2],
  [6.5, 5300, 5, 3, 3, 3, 3],
  [7.5, 7210, 3, 4, 2, 4, 3],
  [8, 8610, 2.5, 4, 2, 5, 4],
]
export function seed(today: string, { sleepGoal, stepGoal }: Profile): Journal {
  const logs: Journal = {}
  calendar(today, 15)
    .slice(0, -1)
    .forEach((date, i) => {
      const [sleepHours, steps, screenHours, mood, stress, quality, energy] =
        samples[i]
      logs[date] = entry.parse({
        date,
        source: 'demo',
        sleepGoal,
        stepGoal,
        sleepHours,
        steps,
        screenHours,
        mood,
        stress,
        quality,
        energy,
        unsafe: i === 4,
        notes:
          i === 13
            ? 'Walked home through the park.'
            : i === 9
              ? 'Stayed up working on the presentation.'
              : '',
      })
    })
  return logs
}
