import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, Play, Sparkles, CheckCircle2, Clock, Dumbbell } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { generateWeeklyPlan, todaySession, DAY_NAMES, GOAL_BLURB, TIME_LABEL } from '../lib/ai'
import { getPose, localize, CATEGORIES } from '../data/poses'

export default function Planner() {
  const { t, i18n } = useTranslation()
  const { profile, plan, setPlanData } = useApp()
  const navigate = useNavigate()
  const lang = i18n.language
  const [regenerating, setRegenerating] = useState(false)

  const today = new Date().getDay()

  const regenerate = async () => {
    setRegenerating(true)
    await new Promise((r) => setTimeout(r, 600))
    const newPlan = generateWeeklyPlan(profile, lang)
    await setPlanData(newPlan)
    setRegenerating(false)
  }

  const startToday = () => {
    const todays = todaySession(plan, today)
    if (!todays) return
    navigate('/practice')
  }

  const weekly = useMemo(() => {
    if (!plan?.weekly) return []
    const sorted = [...plan.weekly].sort((a, b) => {
      const da = (a.day - today + 7) % 7
      const db = (b.day - today + 7) % 7
      return da - db
    })
    return sorted
  }, [plan, today])

  if (!plan) {
    return (
      <div className="py-10 text-center">
        <p className="mb-4 text-slate-400">{t('common.loading')}</p>
        <button onClick={regenerate} className="btn-primary">{t('planner.regenerate')}</button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">{t('planner.title')}</h1>
          <p className="text-sm text-slate-400">{t('planner.subtitle')}</p>
        </div>
        <button onClick={regenerate} disabled={regenerating} className="btn-ghost shrink-0">
          <RefreshCw size={16} className={regenerating ? 'animate-spin' : ''} /> {t('planner.regenerate')}
        </button>
      </div>

      {/* Weekly goal summary */}
      <div className="gradient-border rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-accent-400">{t('planner.weeklyGoal')}</p>
            <p className="mt-1 font-display text-xl font-bold text-white">
              {plan.daysPerWeek} {t('common.days')} × {plan.durationPerSession} {t('common.minutes')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-sage-400" />
            <p className="text-sm text-slate-300">{t('planner.focusAreas')}:</p>
            {plan.focus?.slice(0, 3).map((f, i) => (
              <span key={f + i} className="chip" style={{ color: CATEGORIES[f]?.color, background: `${CATEGORIES[f]?.color}20` }}>{CATEGORIES[f]?.[lang] || f}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly plan */}
      <div>
        <h2 className="section-title mb-3">{t('planner.yourPlan')}</h2>
        <div className="grid gap-3">
          <AnimatePresence>
            {weekly.map((day, i) => {
              const isToday = day.day === today
              const poses = (day.poses || []).map((p) => getPose(p.id)).filter(Boolean)
              return (
                <motion.div
                  key={day.day}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${isToday ? 'gradient-border' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display font-bold ${isToday ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-300'}`}>
                      {isToday ? '✨' : DAY_NAMES[lang]?.[day.day]?.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-white">
                        {DAY_NAMES[lang]?.[day.day]} {isToday && <span className="ml-1 rounded-full bg-accent-600/30 px-2 py-0.5 text-xs text-accent-400">{t('planner.today')}</span>}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {localize(GOAL_BLURB[plan.profile?.goal], lang)} · {day.duration} {t('common.minutes')} · {localize(day.time, lang)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex -space-x-2">
                      {poses.slice(0, 4).map((p) => (
                        <span key={p.id} title={localize(p.label, lang)} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-base-800 bg-base-700 text-sm">{p.icon}</span>
                      ))}
                      {poses.length > 4 && <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-base-800 bg-base-700 text-[10px] text-slate-300">+{poses.length - 4}</span>}
                    </div>
                    {isToday && (
                      <button onClick={startToday} className="btn-primary mt-1 px-4 py-2 text-sm">
                        <Play size={14} /> {t('planner.startToday')}
                      </button>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* How it works */}
      <div className="glass rounded-3xl p-6">
        <h2 className="section-title mb-4">{t('planner.howItWorks')}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[['🎯', 'step1'], ['⚙️', 'step2'], ['🚀', 'step3']].map(([icon, key], i) => (
            <div key={key} className="flex flex-col items-center gap-2 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-600/20 text-2xl">{icon}</span>
              <p className="text-sm text-slate-300">{t(`planner.${key}`)}</p>
              {i < 2 && <span className="hidden text-accent-400 sm:block">→</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: <Dumbbell size={18} />, label: t('planner.duration'), value: `${plan.durationPerSession}m` },
          { icon: <CheckCircle2 size={18} />, label: t('planner.weeklyGoal'), value: `${plan.daysPerWeek} ${t('common.days')}` },
          { icon: <Clock size={18} />, label: t('profile.preferredTime'), value: localize(plan.profile?.preferredTime ? TIME_LABEL[plan.profile.preferredTime] : {}, lang) }
        ].map((s, i) => (
          <div key={i} className="glass flex items-center gap-3 rounded-3xl p-4">
            <span className="text-accent-400">{s.icon}</span>
            <div>
              <p className="font-display font-bold text-white">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
