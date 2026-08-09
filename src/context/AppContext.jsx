import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { db, getProfile, saveProfile, getSettings, saveSettings, getSessions, addSession, getPlan, savePlan, getBadges, saveBadges } from '../lib/db'
import { initI18n } from '../i18n'

const AppContext = createContext(null)

export function useApp() {
  return useContext(AppContext)
}

// Level curve: each level needs level*100 xp
export const xpForLevel = (level) => level * 100
export const levelFromXp = (xp) => {
  let level = 1
  let remaining = xp
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level)
    level++
  }
  return { level, currentXp: remaining, nextXp: xpForLevel(level) }
}

const BADGE_DEFS = [
  { id: 'first-session', icon: '🌱', labelKey: 'firstSession', descKey: 'firstSessionDesc' },
  { id: 'week-warrior', icon: '🔥', labelKey: 'weekWarrior', descKey: 'weekWarriorDesc' },
  { id: 'streak-master', icon: '⚡', labelKey: 'streakMaster', descKey: 'streakMasterDesc' },
  { id: 'alignment-pro', icon: '🎯', labelKey: 'alignmentPro', descKey: 'alignmentProDesc' },
  { id: 'early-bird', icon: '🌅', labelKey: 'earlyBird', descKey: 'earlyBirdDesc' },
  { id: 'zen-master', icon: '🧘', labelKey: 'zenMaster', descKey: 'zenMasterDesc' },
  { id: 'pose-explorer', icon: '🗺️', labelKey: 'poseExplorer', descKey: 'poseExplorerDesc' }
]

export function AppProvider({ children }) {
  const [profile, setProfile] = useState(null)
  const [settings, setSettings] = useState(null)
  const [sessions, setSessions] = useState([])
  const [plan, setPlan] = useState(null)
  const [badges, setBadgesState] = useState([])
  const [lang, setLang] = useState('en')
  const [ready, setReady] = useState(false)
  const [installEvt, setInstallEvt] = useState(null)
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    (async () => {
      const p = await getProfile()
      const s = await getSettings()
      const sesses = await getSessions()
      const pl = await getPlan()
      const b = await getBadges()
      setProfile(p)
      setSettings(s)
      setSessions(sesses)
      setPlan(pl)
      setBadgesState(b)
      setLang(s.language || 'en')
      initI18n(s.language || 'en')
      setReady(true)
    })()
  }, [])

  useEffect(() => {
    const onInstall = (e) => { e.preventDefault(); setInstallEvt(e) }
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('beforeinstallprompt', onInstall)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('beforeinstallprompt', onInstall)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const updateProfile = useCallback(async (updates) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates }
      saveProfile(next)
      return next
    })
  }, [])

  const updateSettings = useCallback(async (updates) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates }
      saveSettings(next)
      return next
    })
    if (updates.language) {
      setLang(updates.language)
      initI18n(updates.language)
    }
  }, [])

  const changeLanguage = useCallback((l) => {
    updateSettings({ language: l })
    setLang(l)
    initI18n(l)
  }, [updateSettings])

  // ---------- Gamification engine ----------

  const checkBadges = useCallback((list, ses = sessions) => {
    const newBadges = [...list]
    const distinctDays = new Set(ses.map((s) => new Date(s.timestamp).toDateString()))
    const firstSession = ses.length > 0
    const weekWarrior = ses.filter((s) => { const d = new Date(s.timestamp); const now = new Date(); const diff = (now - d) / 86400000; return diff < 7 && diff >= 0 }).length >= 5
    const streakDays = distinctDays.size
    const alignmentPro = ses.some((s) => (s.avgScore || 0) >= 90)
    const earlyBird = ses.some((s) => new Date(s.timestamp).getHours() < 8)
    const zenMaster = ses.some((s) => s.durationMin >= 30)
    const uniquePoses = new Set(ses.flatMap((s) => (s.poseIds || [])))
    const poseExplorer = uniquePoses.size >= 10

    const defs = { 'first-session': firstSession, 'week-warrior': weekWarrior, 'streak-master': streakDays >= 7, 'alignment-pro': alignmentPro, 'early-bird': earlyBird, 'zen-master': zenMaster, 'pose-explorer': poseExplorer }
    for (const [id, earned] of Object.entries(defs)) {
      if (earned && !newBadges.includes(id)) newBadges.push(id)
    }
    return newBadges
  }, [sessions])

  const recordSession = useCallback(async (sessionData) => {
    const timestamp = Date.now()
    const newSessions = await addSession({ ...sessionData, timestamp })
    setSessions(newSessions)
    const newBadges = checkBadges(badges, newSessions)
    if (newBadges.length !== badges.length) {
      setBadgesState(newBadges)
      saveBadges(newBadges)
    }
    return newSessions
  }, [badges, checkBadges])

  const setPlanData = useCallback(async (p) => {
    setPlan(p)
    await savePlan(p)
  }, [])

  const resetAll = useCallback(async () => {
    await Promise.all([
      db.remove('profile'),
      db.remove('sessions'),
      db.remove('plan'),
      db.remove('badges'),
      db.remove('settings')
    ])
    window.location.reload()
  }, [])

  const installApp = useCallback(async () => {
    if (!installEvt) return false
    installEvt.prompt()
    await installEvt.userChoice
    setInstallEvt(null)
    return true
  }, [installEvt])

  const value = useMemo(() => ({
    profile, settings, sessions, plan, badges, lang, ready, online, installEvt,
    updateProfile, updateSettings, changeLanguage, recordSession, setPlanData, checkBadges, resetAll, installApp,
    levelInfo: profile ? levelFromXp(profile.xp || 0) : { level: 1, currentXp: 0, nextXp: 100 },
    badgeDefs: BADGE_DEFS
  }), [profile, settings, sessions, plan, badges, lang, ready, online, installEvt, updateProfile, updateSettings, changeLanguage, recordSession, setPlanData, checkBadges, resetAll, installApp])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
