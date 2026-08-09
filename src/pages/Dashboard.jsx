import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js'
import { Bar, Line, Doughnut } from 'react-chartjs-2'
import { Flame, Trophy, TrendingUp, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { POSES, CATEGORIES } from '../data/poses'
import { EmptyState, XpRing } from '../components/ui'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

export default function Dashboard() {
  const { t, i18n } = useTranslation()
  const { sessions, profile, levelInfo, badges, badgeDefs } = useApp()
  const lang = i18n.language

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const weekData = useMemo(() => {
    const arr = Array(7).fill(0)
    const now = new Date()
    const monday = new Date(now)
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
    monday.setHours(0, 0, 0, 0)
    sessions.forEach((s) => {
      const d = new Date(s.timestamp)
      if (d >= monday && d <= now) {
        const idx = (d.getDay() + 6) % 7
        arr[idx] += s.durationMin || 0
      }
    })
    return arr
  }, [sessions])

  const alignmentTrend = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => a.timestamp - b.timestamp).slice(-10)
    return sorted
  }, [sessions])

  const categoryMix = useMemo(() => {
    const counts = {}
    sessions.forEach((s) => {
      (s.poseIds || []).forEach((id) => {
        const pose = POSES.find((p) => p.id === id)
        if (!pose) return
        counts[pose.category] = (counts[pose.category] || 0) + 1
      })
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }, [sessions])

  const insights = useMemo(() => {
    const list = []
    const totalMin = sessions.reduce((a, s) => a + (s.durationMin || 0), 0)
    if (sessions.length >= 3) {
      const avgScore = sessions.reduce((a, s) => a + (s.avgScore || 0), 0) / sessions.length
      if (avgScore >= 80) list.push({ icon: '🎯', text: t('gamification.alignmentProDesc') })
      else if (avgScore > 0) list.push({ icon: '💪', text: `Align: ${Math.round(avgScore)}% — press into the mat` })
    }
    if (totalMin >= 60) list.push({ icon: '🔥', text: `${Math.round(totalMin)} ${t('common.minutes')} total — building a strong habit` })
    const cats = categoryMix.length
    if (cats >= 3) list.push({ icon: '🧘', text: `${cats} categories explored — well-rounded practice` })
    return list
  }, [sessions, categoryMix, t])

  const recent = useMemo(() => [...sessions].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5), [sessions])

  const chartColors = ['#7c3aed', '#38bdf8', '#a3e635', '#fb7185', '#fbbf24', '#a78bfa']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">{t('dashboard.title')}</h1>
          <p className="text-sm text-slate-400">{profile?.name || 'Yogi'} · {profile?.goal}</p>
        </div>
        <XpRing level={levelInfo.level} currentXp={levelInfo.currentXp} nextXp={levelInfo.nextXp} size={72} />
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          icon="🧘"
          title={t('dashboard.noData')}
          action={<Link to="/practice" className="btn-primary">{t('home.start')}</Link>}
        />
      ) : (
        <>
          {/* Chart row */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass rounded-3xl p-5">
              <p className="mb-4 text-sm font-semibold text-white">{t('dashboard.weeklyActivity')} ({t('common.minutes')})</p>
              <Bar
                data={{
                  labels: days,
                  datasets: [{
                    data: weekData,
                    backgroundColor: weekData.map((_, i) => i === new Date().getDay() ? '#a3e635' : 'rgba(124,58,237,0.6)'),
                    borderRadius: 8,
                    maxBarThickness: 32
                  }]
                }}
                options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { color: '#64748b' } }, x: { ticks: { color: '#94a3b8' } } } }}
              />
            </div>

            <div className="glass rounded-3xl p-5">
              <p className="mb-4 text-sm font-semibold text-white">{t('dashboard.alignmentTrend')}</p>
              {alignmentTrend.length >= 2 ? (
                <Line
                  data={{
                    labels: alignmentTrend.map((s) => new Date(s.timestamp).toLocaleDateString(lang, { day: 'numeric', month: 'short' })),
                    datasets: [{
                      data: alignmentTrend.map((s) => s.avgScore),
                      borderColor: '#7dd3fc',
                      backgroundColor: 'rgba(56,189,248,0.15)',
                      fill: true,
                      tension: 0.4,
                      pointBackgroundColor: '#38bdf8'
                    }]
                  }}
                  options={{ plugins: { legend: { display: false } }, scales: { y: { min: 0, max: 100, ticks: { color: '#64748b' } }, x: { ticks: { color: '#94a3b8', maxRotation: 0 } } } }}
                />
              ) : (
                <div className="flex h-40 items-center justify-center text-sm text-slate-500">{t('dashboard.empty')}</div>
              )}
            </div>
          </div>

          {/* Category mix + insights */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass rounded-3xl p-5">
              <p className="mb-4 text-sm font-semibold text-white">{t('dashboard.categoryBreakdown')}</p>
              {categoryMix.length ? (
                <Doughnut
                  data={{
                    labels: categoryMix.map(([c]) => CATEGORIES[c]?.[lang] || c),
                    datasets: [{
                      data: categoryMix.map(([, n]) => n),
                      backgroundColor: categoryMix.map(([c], i) => CATEGORIES[c]?.color || chartColors[i % chartColors.length]),
                      borderWidth: 0
                    }]
                  }}
                  options={{ plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', usePointStyle: true } } }, cutout: '68%' }}
                />
              ) : <div className="flex h-40 items-center justify-center text-sm text-slate-500">{t('dashboard.empty')}</div>}
            </div>

            <div className="glass rounded-3xl p-5">
              <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-white"><Sparkles size={16} className="text-sage-400" /> {t('dashboard.insights')}</p>
              <div className="space-y-3">
                {insights.length ? insights.map((ins, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-2xl bg-white/5 p-3">
                    <span className="text-xl">{ins.icon}</span>
                    <p className="text-sm text-slate-300">{ins.text}</p>
                  </div>
                )) : <p className="text-sm text-slate-500">{t('dashboard.empty')}</p>}
              </div>

              {/* Badges */}
              <p className="mb-3 mt-5 flex items-center gap-2 text-sm font-semibold text-white"><Trophy size={16} className="text-gold-400" /> {t('gamification.badges')}</p>
              <div className="grid grid-cols-4 gap-2">
                {badgeDefs.map((b) => {
                  const earned = badges.includes(b.id)
                  return (
                    <div key={b.id} title={t(`gamification.${b.descKey}`)} className={`flex flex-col items-center gap-1 rounded-2xl p-2 text-center ${earned ? 'bg-gold-400/15' : 'bg-white/5 opacity-40'}`}>
                      <span className={`text-xl ${earned ? '' : 'grayscale'}`}>{earned ? b.icon : '🔒'}</span>
                      <span className="text-[9px] text-slate-400">{t(`gamification.${b.labelKey}`)}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Recent sessions */}
          <div>
            <h2 className="section-title mb-3">{t('dashboard.recentSessions')}</h2>
            <div className="space-y-2">
              {recent.map((s, i) => (
                <div key={i} className="glass flex items-center justify-between rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-600/20 text-lg">{s.poseIds?.[0] ? POSES.find((p) => p.id === s.poseIds[0])?.icon : '🧘'}</div>
                    <div>
                      <p className="text-sm font-semibold text-white">{s.posesDone} {t('practice.posesDone').toLowerCase()} · {s.durationMin} {t('common.minutes')}</p>
                      <p className="text-xs text-slate-500">{new Date(s.timestamp).toLocaleString(lang, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-semibold ${s.avgScore >= 80 ? 'text-sage-400' : 'text-slate-300'}`}>{s.avgScore || 0}%</span>
                    <span className="chip bg-accent-600/20 text-accent-400">+{s.xpEarned || 0} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Streak banner */}
          <div className="flex items-center justify-between rounded-3xl bg-gradient-to-r from-coral-400/20 to-gold-400/20 p-5">
            <div className="flex items-center gap-3">
              <Flame size={28} className="text-coral" />
              <div>
                <p className="font-display font-bold text-white">{t('dashboard.streak')}</p>
                <p className="text-xs text-slate-400">{levelInfo.currentXp}/{levelInfo.nextXp} XP · Lv {levelInfo.level}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-gold-400">
              <TrendingUp size={18} />
              <span className="font-bold">{sessions.length} {t('common.days')}</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
