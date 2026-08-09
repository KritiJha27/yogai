import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useApp } from '../context/AppContext'
import { generateWeeklyPlan } from '../lib/ai'
import { defaultProfile } from '../lib/db'

const GOALS = ['general', 'flexibility', 'strength', 'weight-loss', 'stress-relief', 'meditation', 'energy']
const LEVELS = ['beginner', 'intermediate', 'advanced']
const DAY_OPTIONS = [3, 5, 7]
const DURATIONS = [15, 20, 30, 45]
const TIMES = ['morning', 'afternoon', 'evening']
const TIME_ICONS = { morning: '🌅', afternoon: '☀️', evening: '🌙' }
const GOAL_ICONS = ['🧘', '🌿', '💪', '🔥', '😌', '✨', '⚡']
const LEVEL_ICONS = ['🌱', '🌿', '🌳']

export default function Onboarding() {
  const { t, i18n } = useTranslation()
  const { updateProfile, setPlanData } = useApp()
  const [step, setStep] = useState(0)
  const [data, setData] = useState({ ...defaultProfile, name: '' })

  const lang = i18n.language
  const set = (patch) => setData((d) => ({ ...d, ...patch }))

  const finish = async () => {
    const profile = { ...data, name: data.name || 'Yogi', onboardingDone: true, createdAt: Date.now() }
    const plan = generateWeeklyPlan(profile, lang)
    await setPlanData(plan)
    await updateProfile(profile)
  }

  const stepConfigs = [
    { canNext: () => true, render: () => (
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-accent-600 to-skyaccent text-5xl shadow-glow animate-float">🧘</div>
        <h1 className="font-display text-3xl font-extrabold text-white">Yog<span className="shimmer-text">AI</span></h1>
        <p className="mt-2 text-lg text-slate-300">{t('onboarding.subtitle')}</p>
        <div className="mx-auto mt-8 grid max-w-sm grid-cols-1 gap-3">
          {['feature1', 'feature2', 'feature3', 'feature4'].map((f) => (
            <div key={f} className="glass flex items-center gap-3 rounded-2xl px-4 py-3 text-left">
              <span className="h-2 w-2 shrink-0 rounded-full bg-accent-400" />
              <p className="text-sm text-slate-200">{t(`onboarding.${f}`)}</p>
            </div>
          ))}
        </div>
        <button onClick={() => setStep(1)} className="btn-primary mt-8 w-full">{t('onboarding.getStarted')}</button>
      </div>
    ) },
    { canNext: () => !!data.name, render: () => (
      <div>
        <input
          className="input text-center text-lg"
          placeholder="🧘 Your name…"
          value={data.name}
          onChange={(e) => set({ name: e.target.value })}
          autoFocus
        />
        <button onClick={() => setStep(2)} disabled={!data.name} className="btn-primary mt-6 w-full">{t('common.continue')}</button>
      </div>
    ) },
    { canNext: () => !!data.goal, render: () => (
      <div className="grid grid-cols-2 gap-3">
        {GOALS.map((g, i) => (
          <button key={g} onClick={() => set({ goal: g })} className={`card flex flex-col items-center gap-1 p-4 text-center transition-all ${data.goal === g ? 'gradient-border' : 'opacity-80 hover:opacity-100'}`}>
            <span className="text-3xl">{GOAL_ICONS[i]}</span>
            <p className="text-sm font-medium text-white">{t(`profile.goals.${g}`)}</p>
          </button>
        ))}
      </div>
    ) },
    { canNext: () => !!data.experience, render: () => (
      <div className="space-y-3">
        {LEVELS.map((l, i) => (
          <button key={l} onClick={() => set({ experience: l })} className={`card flex w-full items-center justify-between ${data.experience === l ? 'gradient-border' : ''}`}>
            <p className="font-medium text-white">{t(`profile.experienceLevels.${l}`)}</p>
            <span className="text-2xl">{LEVEL_ICONS[i]}</span>
          </button>
        ))}
      </div>
    ) },
    { canNext: () => !!data.daysPerWeek, render: () => (
      <div className="space-y-3">
        {DAY_OPTIONS.map((d, i) => (
          <button key={d} onClick={() => set({ daysPerWeek: d })} className={`card flex w-full items-center justify-between ${data.daysPerWeek === d ? 'gradient-border' : ''}`}>
            <p className="font-medium text-white">{d} {t('common.days')}</p>
            <span className="text-2xl">{'🔥⚡💪'[i]}</span>
          </button>
        ))}
        <p className="text-center text-xs text-slate-500">~{data.daysPerWeek || 5} × {data.minutesPerSession || 20} {t('common.minutes')}</p>
      </div>
    ) },
    { canNext: () => !!data.minutesPerSession, render: () => (
      <div className="grid grid-cols-2 gap-3">
        {DURATIONS.map((d) => (
          <button key={d} onClick={() => set({ minutesPerSession: d })} className={`card flex flex-col items-center gap-1 p-4 ${data.minutesPerSession === d ? 'gradient-border' : ''}`}>
            <p className="font-display text-3xl font-bold text-white">{d}</p>
            <p className="text-xs text-slate-400">{t('common.minutes')}</p>
          </button>
        ))}
      </div>
    ) },
    { canNext: () => !!data.preferredTime, render: () => (
      <div className="grid grid-cols-3 gap-3">
        {TIMES.map((tm) => (
          <button key={tm} onClick={() => set({ preferredTime: tm })} className={`card flex flex-col items-center gap-1 p-4 ${data.preferredTime === tm ? 'gradient-border' : ''}`}>
            <span className="text-3xl">{TIME_ICONS[tm]}</span>
            <p className="text-xs text-slate-400">{tm}</p>
          </button>
        ))}
      </div>
    ) },
    { canNext: () => true, render: () => (
      <div>
        <ul className="mb-6 space-y-2">
          {Array.isArray(t('safety.list', { returnObjects: true })) &&
            t('safety.list', { returnObjects: true }).map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="mt-0.5 text-sage-400">✓</span>{item}
              </li>
            ))}
        </ul>
        <button onClick={finish} className="btn-primary w-full">{t('onboarding.letsGo')}</button>
      </div>
    ) }
  ]

  const current = stepConfigs[step]
  const isLast = step === stepConfigs.length - 1
  const titles = [t('onboarding.title'), t('onboarding.enterName'), t('onboarding.chooseGoal'), t('onboarding.chooseLevel'), t('onboarding.chooseSchedule'), t('profile.sessionLength'), t('onboarding.chooseTime'), t('safety.title')]

  const next = () => { if (current.canNext()) setStep((s) => s + 1) }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center gap-1.5">
          {stepConfigs.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-8 bg-accent-500' : i < step ? 'w-3 bg-accent-600/50' : 'w-3 bg-white/10'}`} />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
            className="glass-strong rounded-4xl p-6"
          >
            <h2 className="mb-5 text-center font-display text-xl font-bold text-white">{titles[step]}</h2>
            {current.render()}

            {step >= 2 && !isLast && (
              <div className="mt-6 flex items-center justify-between">
                <button onClick={() => setStep((s) => s - 1)} className="text-sm text-slate-400 hover:text-white">{t('common.back')}</button>
                <button onClick={next} disabled={!current.canNext()} className="btn-primary px-6">{t('common.continue')}</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
