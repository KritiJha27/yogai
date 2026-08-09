import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Save, ShieldCheck, Camera, CalendarRange, Clock } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { generateWeeklyPlan } from '../lib/ai'
import { XpRing } from '../components/ui'

const GOALS = ['general', 'flexibility', 'strength', 'weight-loss', 'stress-relief', 'meditation', 'energy']
const LEVELS = ['beginner', 'intermediate', 'advanced']
const DAYS = [3, 4, 5, 6, 7]
const DURATIONS = [10, 15, 20, 30, 45, 60]
const TIMES = ['morning', 'afternoon', 'evening']
const AVATARS = ['🧘', '🧘‍♂️', '🧘‍♀️', '🦋', '🌙', '🌻', '🐅', '🪷']
const CATS = ['strength', 'flexibility', 'balance', 'relaxation', 'meditation']

export default function Profile() {
  const { t, i18n } = useTranslation()
  const { profile, updateProfile, setPlanData, levelInfo, sessions } = useApp()
  const lang = i18n.language
  const [form, setForm] = useState(profile)

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const save = async () => {
    await updateProfile(form)
    const plan = generateWeeklyPlan(form, lang)
    await setPlanData(plan)
  }

  const toggleCat = (c) => {
    const cur = form.focus || []
    set({ focus: cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c] })
  }

  const totalMin = sessions.reduce((a, s) => a + (s.durationMin || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">{t('profile.title')}</h1>
          <p className="text-sm text-slate-400">{sessions.length} {t('home.sessionsCompleted').toLowerCase()} · {totalMin} {t('common.minutes')}</p>
        </div>
        <XpRing level={levelInfo.level} currentXp={levelInfo.currentXp} nextXp={levelInfo.nextXp} size={68} />
      </div>

      <div className="glass rounded-3xl p-6">
        {/* Avatar + name */}
        <div className="mb-6 flex items-center gap-4">
          <div className="flex gap-1.5">
            {AVATARS.map((a) => (
              <button key={a} onClick={() => set({ avatar: a })} className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl transition ${form.avatar === a ? 'bg-accent-600/40 ring-2 ring-accent-500' : 'bg-white/5 hover:bg-white/10'}`}>{a}</button>
            ))}
          </div>
          <input className="input flex-1" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder={t('profile.name')} />
        </div>

        {/* Goal */}
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">{t('profile.goal')}</p>
        <div className="mb-5 grid grid-cols-2 gap-2">
          {GOALS.map((g) => (
            <button key={g} onClick={() => set({ goal: g })} className={`chip justify-center py-2 ${form.goal === g ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-300'}`}>{t(`profile.goals.${g}`)}</button>
          ))}
        </div>

        {/* Experience */}
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">{t('profile.experience')}</p>
        <div className="mb-5 grid grid-cols-3 gap-2">
          {LEVELS.map((l) => (
            <button key={l} onClick={() => set({ experience: l })} className={`chip justify-center py-2 ${form.experience === l ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-300'}`}>{t(`profile.experienceLevels.${l}`)}</button>
          ))}
        </div>

        {/* Schedule */}
        <div className="mb-5 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500"><CalendarRange size={12} /> {t('profile.weeklyTarget')}</p>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button key={d} onClick={() => set({ daysPerWeek: d })} className={`chip justify-center py-2 ${form.daysPerWeek === d ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-300'}`}>{d}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500"><Clock size={12} /> {t('profile.sessionLength')}</p>
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <button key={d} onClick={() => set({ minutesPerSession: d })} className={`chip justify-center py-2 ${form.minutesPerSession === d ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-300'}`}>{d}m</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500"><Camera size={12} /> {t('profile.preferredTime')}</p>
            <div className="flex flex-wrap gap-2">
              {TIMES.map((tm) => (
                <button key={tm} onClick={() => set({ preferredTime: tm })} className={`chip justify-center py-2 ${form.preferredTime === tm ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-300'}`}>{'🌅☀️🌙'[TIMES.indexOf(tm)]}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Focus areas */}
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">{t('profile.focusAreas')}</p>
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button key={c} onClick={() => toggleCat(c)} className={`chip py-2 ${(form.focus || []).includes(c) ? 'bg-sage-600 text-base-900' : 'bg-white/5 text-slate-300'}`}>{t(`gamification.${c === 'relaxation' ? 'zenMaster' : 'poseExplorer'}`).split(' ')[0]} · {c}</button>
          ))}
        </div>

        {/* Safety */}
        <div className="mt-5 flex items-start gap-2 rounded-2xl bg-skyaccent/10 p-4 text-sm text-skyaccent-400">
          <ShieldCheck size={18} className="mt-0.5 shrink-0" />
          <p>{t('profile.healthDisclaimer')}</p>
        </div>

        <button onClick={save} className="btn-primary mt-5 w-full"><Save size={18} /> {t('profile.save')}</button>
      </div>
    </div>
  )
}
