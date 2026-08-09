import React, { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Layout from './components/Layout'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import Practice from './pages/Practice'
import Planner from './pages/Planner'
import PoseLibrary from './pages/PoseLibrary'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Teacher from './pages/Teacher'
import SettingsPage from './pages/Settings'
import { registerSW } from 'virtual:pwa-register'

export default function App() {
  const { ready, profile } = useApp()
  const location = useLocation()

  useEffect(() => {
    registerSW({ immediate: true })
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-accent-600 border-t-transparent" />
          <p className="text-slate-400">Namaste 🙏</p>
        </div>
      </div>
    )
  }

  if (!profile?.onboardingDone) {
    return <Onboarding />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/:poseId" element={<Practice />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/library" element={<PoseLibrary />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/teacher" element={<Teacher />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </Layout>
  )
}
