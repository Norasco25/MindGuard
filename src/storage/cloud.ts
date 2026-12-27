import { initializeApp, getApps } from 'firebase/app'
import {
  initializeAuth,
  inMemoryPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  getDocFromServer,
  serverTimestamp,
} from 'firebase/firestore'
import { entry, Journal } from '../domain/journal'
const options = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
}
export const configured = Object.values(options).every(Boolean)

export async function backup(
  action: 'save' | 'read' | 'delete',
  email: string,
  password: string,
  create: boolean,
  logs: Journal,
) {
  const app = getApps()[0] ?? initializeApp(options)
  const auth = initializeAuth(app, { persistence: inMemoryPersistence })
  const login = create
    ? createUserWithEmailAndPassword
    : signInWithEmailAndPassword
  const { user } = await login(auth, email.trim(), password)
  const ref = doc(getFirestore(app), 'journals', user.uid)
  try {
    if (action === 'delete') {
      await deleteDoc(ref)
      return
    }
    if (action === 'save') {
      const entries = Object.values(logs).map((e) => entry.parse(e))
      if (!entries.length || entries.some((e) => e.source !== 'manual'))
        throw Error('Invalid journal')
      await setDoc(ref, { entries, updatedAt: serverTimestamp() })
      return
    }
    const snapshot = await getDocFromServer(ref)
    if (!snapshot.exists()) return {}
    const journal: Journal = {}
    for (const record of entry.array().parse(snapshot.get('entries'))) {
      if (record.source !== 'manual') throw Error('Invalid source')
      journal[record.date] = record
    }
    return journal
  } finally {
    await signOut(auth)
  }
}
