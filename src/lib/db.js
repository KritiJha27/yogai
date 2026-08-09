import localforage from 'localforage'

localforage.config({
  name: 'yogai',
  storeName: 'yogai_store',
  description: 'YogAI local data store'
})

const KEYS = {
  profile: 'profile',
  sessions: 'sessions',
  plan: 'plan',
  settings: 'settings',
  streaks: 'streaks',
  badges: 'badges',
  xpLog: 'xpLog'
}

export const db = {
  async get(key, fallback = null) {
    try {
      const val = await localforage.getItem(KEYS[key])
      return val === null || val === undefined ? fallback : val
    } catch {
      return fallback
    }
  },
  async set(key, value) {
    try {
      await localforage.setItem(KEYS[key], value)
      return true
    } catch {
      return false
    }
  },
  async remove(key) {
    await localforage.removeItem(KEYS[key])
  }
}

export const defaultProfile = {
  name: 'Yogi',
  avatar: '🧘',
  level: 1,
  xp: 0,
  createdAt: Date.now(),
  goal: 'general',
  experience: 'beginner',
  minutesPerSession: 20,
  daysPerWeek: 5,
  preferredTime: 'morning',
  focus: [],
  healthNotes: '',
  onboardingDone: false
}

export const defaultSettings = {
  language: 'en',
  voiceCoach: true,
  voiceCoachSpeed: 1,
  cameraOn: true,
  soundEffects: true,
  haptics: false,
  showMirror: true,
  safetyReminders: true,
  apiKey: ''
}

export async function getProfile() {
  const p = await db.get('profile')
  return { ...defaultProfile, ...p }
}

export async function saveProfile(profile) {
  await db.set('profile', profile)
}

export async function getSettings() {
  const s = await db.get('settings')
  return { ...defaultSettings, ...s }
}

export async function saveSettings(settings) {
  await db.set('settings', settings)
}

export async function getSessions() {
  return (await db.get('sessions', [])) || []
}

export async function addSession(session) {
  const sessions = await getSessions()
  sessions.push({ id: `s${Date.now()}`, ...session })
  await db.set('sessions', sessions)
  return sessions
}

export async function getPlan() {
  return db.get('plan')
}

export async function savePlan(plan) {
  await db.set('plan', plan)
}

export async function getBadges() {
  return (await db.get('badges', [])) || []
}

export async function saveBadges(badges) {
  await db.set('badges', badges)
}
