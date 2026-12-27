jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: require('react-native').View,
  SafeAreaView: require('react-native').View,
}))
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import App from '../App'
jest.mock('../src/storage/cloud', () => ({ configured: false }))
jest.mock('@expo/vector-icons/Feather', () => () => null)
jest.mock('expo-secure-store', () => {
  const saved = new Map()
  return {
    getItemAsync: async (k: string) => saved.get(k),
    setItemAsync: async (k: string, v: string) => saved.set(k, v),
    deleteItemAsync: async (k: string) => saved.delete(k),
  }
})
test('consent, demo, urgent help, personal save and restart', async () => {
  const app = render(<App />)
  fireEvent(
    await screen.findByLabelText('I agree to local tracking'),
    'valueChange',
    true,
  )
  const tap = (text: string) => fireEvent.press(screen.getByText(text))
  tap('Continue')
  await screen.findByText('Start check-in')
  tap('Start check-in')
  tap('Yes')
  expect(screen.getByText('Immediate support')).toBeTruthy()
  fireEvent.press(screen.getByLabelText('Preferences'))
  fireEvent(screen.getByLabelText('Demo mode'), 'valueChange', false)
  tap('Save preferences')
  await screen.findByText('Start check-in')
  tap('Start check-in')
  for (const label of ['Mood', 'Stress', 'Sleep quality', 'Energy'])
    fireEvent.press(screen.getByLabelText(label + ' 3 of 5'))
  tap('No')
  for (const [label, value] of [
    ['Sleep (h)', '7'],
    ['Screen (h)', '4'],
    ['Steps', '3400'],
    ['Notes', 'Quiet morning'],
  ])
    fireEvent.changeText(screen.getByLabelText(label), value)
  tap('Save check-in')
  await screen.findByText('Check-in complete')
  app.unmount()
  render(<App />)
  await screen.findByText('Check-in complete')
  tap('Edit today’s check-in')
  expect(screen.getByDisplayValue('Quiet morning')).toBeTruthy()
})
