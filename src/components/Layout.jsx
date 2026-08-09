import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Home, Camera, CalendarRange, BookOpen, LineChart, Bot, User, Settings, WifiOff } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useTranslation } from 'react-i18next'

const NAV = [
  { to: '/', icon: Home, key: 'nav.home' },
  { to: '/practice', icon: Camera, key: 'nav.practice' },
  { to: '/planner', icon: CalendarRange, key: 'nav.planner' },
  { to: '/library', icon: BookOpen, key: 'nav.library' },
  { to: '/dashboard', icon: LineChart, key: 'nav.dashboard' },
  { to: '/teacher', icon: Bot, key: 'nav.teacher' },
  { to: '/profile', icon: User, key: 'nav.profile' },
  { to: '/settings', icon: Settings, key: 'nav.settings' }
]

function LevelBadge() {
  const { profile, levelInfo } = useApp()
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
      <span className="text-xl">{profile?.avatar || '🧘'}</span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white">{profile?.name || 'Yogi'}</p>
        <p className="text-xs text-accent-400">Lv {levelInfo.level} · {profile?.xp || 0} XP</p>
      </div>
    </div>
  )
}

export default function Layout({ children }) {
  const location = useLocation()
  const { t } = useTranslation()
  const { online, profile } = useApp()

  const isPractice = location.pathname.startsWith('/practice')
  if (isPractice) return <>{children}</>

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-2 border-r border-white/5 bg-base-800/50 p-4 backdrop-blur-xl lg:flex">
        <div className="mb-2 flex items-center gap-2 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-600 to-skyaccent text-lg shadow-glow">🧘</div>
          <div>
            <p className="font-display text-lg font-bold text-white">Yog<span className="text-accent-400">AI</span></p>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">{t('app.tagline')}</p>
          </div>
        </div>

        <LevelBadge />

        <nav className="mt-2 flex flex-1 flex-col gap-1">
          {NAV.map(({ to, icon: Icon, key }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-accent-600/20 text-accent-400 shadow-[inset_0_0_0_1px_rgba(124,58,237,0.4)]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => registerServiceWorker()}
          className="rounded-xl bg-gradient-to-r from-accent-600 to-skyaccent px-3 py-2 text-center text-sm font-bold text-white"
        >
          ⬇ {t('home.installApp')}
        </button>
        <div className="flex items-center gap-1.5 px-2 text-xs text-slate-500">
          <span className={`h-2 w-2 rounded-full ${online ? 'bg-sage-400' : 'bg-coral'}`} />
          {online ? 'Online' : t('common.offline')}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/5 bg-base-900/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent-600 to-skyaccent text-sm">🧘</div>
          <p className="font-display font-bold text-white">Yog<span className="text-accent-400">AI</span></p>
        </div>
        {!online && <WifiOff size={18} className="text-coral" />}
        <NavLink to="/profile" className="text-xl">{profile?.avatar || '🧘'}</NavLink>
      </header>

      {/* Main content */}
      <main className="min-h-screen w-full pb-24 lg:pb-8 lg:pl-0">
        <div className="mx-auto w-full max-w-5xl px-4 pt-20 lg:px-8 lg:pt-8">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="safe-area fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-white/10 bg-base-900/90 px-1 py-2 backdrop-blur-xl lg:hidden">
        {NAV.filter((n) => !['/profile', '/settings'].includes(n.to)).map(({ to, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-medium transition-colors ${
                isActive ? 'text-accent-400' : 'text-slate-500'
              }`
            }
          >
            <Icon size={20} />
            <span className="whitespace-nowrap">{t(key)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration().then((r) => r && r.update())
  }
}
