import React, { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Play, ArrowRight, CalendarRange, Flame, Trophy, Download } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { todaySession } from '../lib/ai'
import { POSES, getPose, localize, DIFFICULTIES } from '../data/poses'
import { StatCard, XpRing } from '../components/ui'

const TIPS = [
  { en: 'Find your edge gently — the pose is 50% breath, 50% body.', hi: 'अपनी सीमा को धीरे से पाएँ — आसन 50% साँस, 50% शरीर।', es: 'Encuentra tu límite con suavidad — la postura es 50% respiración.', fr: 'Trouvez votre limite en douceur — la posture est 50 % souffle.', de: 'Finde deine Grenze sanft — die Haltung ist 50 % Atem.' },
  { en: 'Press into your mat and lift through your heart for better balance.', hi: 'मैट पर दबाएँ और संतुलन के लिए हृदय को ऊपर उठाएँ।', es: 'Presiona la esterilla y eleva el pecho para mejor equilibrio.', fr: 'Appuyez sur le tapis et ouvrez le cœur pour l\'équilibre.', de: 'Drücke in die Matte und hebe das Herz für mehr Balance.' },
  { en: 'A steady, even breath is the sign of a steady mind.', hi: 'स्थिर और समान साँस स्थिर मन की निशानी है।', es: 'Una respiración constante es señal de una mente serena.', fr: 'Un souffle régulier signe un esprit apaisé.', de: 'Gleichmäßiger Atem ist das Zeichen eines ruhigen Geistes.' },
  { en: 'Rest is a part of practice. Savasana counts as a win.', hi: 'विश्राम भी अभ्यास का हिस्सा है। शवासन भी जीत है।', es: 'Descansar también es práctica. Savasana cuenta.', fr: 'Le repos fait partie de la pratique. Savasana compte.', de: 'Ruhe gehört zur Praxis. Savasana zählt.' }
]

export default function Home() {
  const { t, i18n } = useTranslation()
  const { profile, sessions, plan, levelInfo, installEvt, installApp } = useApp()
  const navigate = useNavigate()
  const lang = i18n.language

  const stats = useMemo(() => {
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7))
    weekStart.setHours(0, 0, 0, 0)
    const week = sessions.filter((s) => s.timestamp >= weekStart.getTime())
    const minutes = week.reduce((a, s) => a + (s.durationMin || 0), 0)
    const daysSet = new Set(sessions.map((s) => new Date(s.timestamp).toDateString()))
    let streak = 0
    const cursor = new Date()
    while (daysSet.has(cursor.toDateString())) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    }
    return { sessions: week.length, minutes: Math.round(minutes), streak }
  }, [sessions])

  const today = useMemo(() => todaySession(plan) || null, [plan])
  const tip = useMemo(() => TIPS[new Date().getDate() % TIPS.length], [])
  const featured = useMemo(() => {
    const focus = profile?.focus?.length ? profile.focus : ['strength', 'flexibility', 'balance']
    return POSES.filter((p) => focus.includes(p.category)).slice(0, 4)
  }, [profile])

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-4xl gradient-border p-6 lg:p-8">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-accent-600/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm uppercase tracking-widest text-accent-400">{t('home.greeting')} 🙏</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-white lg:text-4xl">
              {t('home.welcome')}, <span className="shimmer-text">{profile?.name || 'Yogi'}</span>
            </h1>
            <p className="mt-2 text-slate-300">{localize(tip, lang)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => navigate(today ? '/practice' : '/planner')} className="btn-primary">
                <Play size={18} /> {today ? t('home.start') : t('planner.yourPlan')}
              </button>
              <Link to="/teacher" className="btn-ghost">
                <ArrowRight size={18} /> {t('nav.teacher')}
              </Link>
            </div>
          </div>
          <div className="flex items-center justify-center">
            <XpRing level={levelInfo.level} currentXp={levelInfo.currentXp} nextXp={levelInfo.nextXp} />
          </div>
        </div>
      </div>

      {installEvt && (
        <button onClick={installApp} className="card flex w-full items-center justify-between bg-gradient-to-r from-accent-600/30 to-skyaccent/30">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-600 text-white"><Download size={20} /></div>
            <div>
              <p className="font-semibold text-white">{t('home.installApp')}</p>
              <p className="text-xs text-slate-400">{t('home.installHint')}</p>
            </div>
          </div>
          <span className="font-bold text-accent-400">{t('common.continue')} →</span>
        </button>
      )}

      {/* Quick stats */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">{t('home.quickStats')}</h2>
          <Link to="/dashboard" className="text-xs font-medium text-accent-400 hover:text-accent-500">{t('home.viewAll')} →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon="⏱" value={stats.minutes} label={t('home.minutesPracticed')} gradient="from-accent-600/40 to-skyaccent/40" />
          <StatCard icon="🧘" value={stats.sessions} label={t('home.sessionsCompleted')} gradient="from-sage-600/40 to-skyaccent/40" />
          <StatCard icon="🔥" value={stats.streak} label={t('home.streakDays')} sub={`${levelInfo.level} · ${levelInfo.currentXp}/${levelInfo.nextXp} XP`} gradient="from-coral-400/40 to-gold-400/40" />
          <StatCard icon="🎯" value={`Lv ${levelInfo.level}`} label={t('gamification.yourLevel')} gradient="from-gold-400/40 to-accent-600/40" />
        </div>
      </div>

      {/* Today's session */}
      {today && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <CalendarRange size={18} className="text-accent-400" />
            <h2 className="section-title">{t('home.todaysSession')}</h2>
          </div>
          <div className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-600 to-skyaccent text-2xl">
                {getPose(today.poses[0]?.id)?.icon || '🧘'}
              </div>
              <div>
                <p className="font-display font-bold text-white">{localize(today.title, lang)}</p>
                <p className="text-xs text-slate-400">
                  {today.duration} {t('common.minutes')} · {today.poses.length} {t('practice.posesDone').toLowerCase()} · {localize(today.time, lang)}
                </p>
              </div>
            </div>
            <button onClick={() => navigate('/practice')} className="btn-primary shrink-0">
              <Play size={18} /> {t('home.start')}
            </button>
          </div>
        </div>
      )}

      {/* Featured poses */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">{t('home.featuredPoses')}</h2>
          <Link to="/library" className="text-xs font-medium text-accent-400 hover:text-accent-500">{t('home.viewAll')} →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {featured.map((p) => (
            <Link key={p.id} to={`/practice/${p.id}`} className="card group p-4 hover:border-accent-600/50">
              <div className="mb-2 flex items-start justify-between">
                <span className="text-3xl transition-transform group-hover:scale-110">{p.icon}</span>
                <span className="text-[10px] font-semibold text-slate-500">{localize(DIFFICULTIES[p.difficulty], lang)}</span>
              </div>
              <p className="text-sm font-semibold text-white">{localize(p.label, lang)}</p>
              <p className="text-xs text-slate-400">{localize(p.sanskrit, lang)}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Badges teaser */}
      <Link to="/dashboard" className="card flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-400/20 text-gold-400"><Trophy size={20} /></div>
        <div>
          <p className="font-semibold text-white">{t('gamification.achievements')}</p>
          <p className="text-xs text-slate-400">{t('home.streakDays')}: {stats.streak} {t('common.days')} 🔥</p>
        </div>
        <Flame size={18} className="ml-auto text-coral" />
      </Link>
    </div>
  )
}
