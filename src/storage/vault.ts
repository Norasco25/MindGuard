import * as vault from 'expo-secure-store'
import { z } from 'zod'
import { entry, Entry, Journal, preferences, Profile } from '../domain/journal'

const profileKey = 'mind.profile'
const indexKey = 'mind.months'
const key = (date: string) => 'mind.' + date
const read = async (name: string) =>
  JSON.parse((await vault.getItemAsync(name)) ?? 'null')
const write = (name: string, value: unknown) =>
  vault.setItemAsync(name, JSON.stringify(value))
const dates = async (name: string) =>
  z.array(z.string()).parse((await read(name)) ?? [])

export async function restore() {
  const profile = preferences.nullable().parse(await read(profileKey))
  const personal: Journal = {}
  for (const month of await dates(indexKey)) {
    for (const date of await dates(key(month))) {
      const record = await read(key(date))
      if (record) personal[date] = entry.parse(record)
    }
  }
  return { profile, personal }
}
export const saveProfile = (profile: Profile) =>
  write(profileKey, preferences.parse(profile))
export async function saveEntry(record: Entry) {
  entry.parse(record)
  if (record.source === 'demo') return
  const month = record.date.slice(0, 7)
  // Index first so an interrupted write never leaves an undiscoverable private record.
  for (const [name, id] of [
    [indexKey, month],
    [key(month), record.date],
  ]) {
    const ids = await dates(name)
    if (!ids.includes(id)) await write(name, [...ids, id])
  }
  await write(key(record.date), record)
}
export async function erase() {
  for (const month of await dates(indexKey)) {
    for (const date of await dates(key(month)))
      await vault.deleteItemAsync(key(date))
    await vault.deleteItemAsync(key(month))
  }
  await vault.deleteItemAsync(indexKey)
  await vault.deleteItemAsync(profileKey)
}
