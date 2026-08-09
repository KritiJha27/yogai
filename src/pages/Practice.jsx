import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Camera, CameraOff, Mic, MicOff, RefreshCw, Check, AlertTriangle, Maximize2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { getCameraStream, startPoseTracking, stopPoseTracking, poseEventBus } from '../lib/poseDetector'
import { analyzePose } from '../lib/poseEngine'
import { getPose, localize } from '../data/poses'
import { generateSession, todaySession } from '../lib/ai'
import { speak, stopSpeaking, initVoices } from '../lib/voice'
import { Modal } from '../components/ui'

const READY_DELAY = 3000

export default function Practice() {
  const { poseId } = useParams()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const { profile, settings, plan, recordSession } = useApp()
  const lang = i18n.language

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const landmarkRef = useRef(null)
  const analysisRef = useRef({ score: 0, feedback: [] })
  const lastSpeakRef = useRef(0)

  const [session, setSession] = useState([])
  const [poseIdx, setPoseIdx] = useState(0)
  const [phase, setPhase] = useState('setup') // setup | countdown | active | transition | summary
  const [countdown, setCountdown] = useState(READY_DELAY / 1000)
  const [elapsed, setElapsed] = useState(0)
  const [cameraOn, setCameraOn] = useState(false)
  const [modelLoading, setModelLoading] = useState(false)
  const [mirror, setMirror] = useState(settings?.mirrorView ?? true)
  const [voiceOn, setVoiceOn] = useState(settings?.voiceCoach ?? true)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState([])
  const [inPose, setInPose] = useState(false)
  const [sessionLog, setSessionLog] = useState([])
  const [elapsedTotal, setElapsedTotal] = useState(0)
  const [showEndConfirm, setShowEndConfirm] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [safetyPause, setSafetyPause] = useState(false)
  const [fsMode, setFsMode] = useState(false)

  const currentPose = session[poseIdx]

  // Refs for latest callbacks to avoid stale closures in timers
  const nextPoseRef = useRef(() => {})
  const finishSessionRef = useRef(() => {})
  nextPoseRef.current = () => nextPose()
  finishSessionRef.current = () => finishSession()

  const beginSession = useCallback(() => {
    setSessionLog([])
    setElapsedTotal(0)
    setPoseIdx(0)
    setSafetyPause(false)
    setPhase('countdown')
  }, [])

  // ---------- Session building ----------
  useEffect(() => {
    if (poseId) {
      const p = getPose(poseId)
      if (p) {
        setSession([{ ...p, hold: p.defaultHold, order: 0 }])
        return
      }
    }
    const todays = todaySession(plan)
    if (todays && todays.poses.length) {
      const poses = todays.poses
        .map((sp) => ({ ...getPose(sp.id), hold: sp.hold }))
        .filter(Boolean)
        .sort((a, b) => a.order - b.order)
      setSession(poses)
      return
    }
    const gen = generateSession(profile?.minutesPerSession || 20, profile?.focus || [], profile?.experience || 'beginner')
    setSession(gen)
  }, [poseId, plan, profile])

  useEffect(() => {
    initVoices()
  }, [])

  // ---------- Camera ----------
  const startCamera = useCallback(async () => {
    setModelLoading(true)
    setCameraError('')
    try {
      const stream = await getCameraStream('user')
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      const ok = await startPoseTracking(videoRef.current, canvasRef.current)
      if (!ok) throw new Error('model-failed')
      setCameraOn(true)
      beginSession()
    } catch (err) {
      console.error(err)
      setCameraError(err.message === 'pose-model-failed' || err.message === 'model-failed' ? 'model-failed' : 'camera-error')
      setCameraOn(false)
    } finally {
      setModelLoading(false)
    }
  }, [beginSession])

  const stopCamera = useCallback(() => {
    stopPoseTracking()
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop())
      streamRef.current = null
    }
    setCameraOn(false)
  }, [])

  useEffect(() => {
    const unsub = poseEventBus.on(({ type, data }) => {
      if (type === 'pose-ready') {
        landmarkRef.current = data.landmarks
      }
    })
    return () => {
      unsub()
      stopCamera()
      stopSpeaking()
    }
  }, [stopCamera])

  // ---------- Analysis loop ----------
  useEffect(() => {
    if (phase !== 'active' || !cameraOn) return
    const iv = setInterval(() => {
      const lms = landmarkRef.current
      if (!lms || !currentPose) {
        analysisRef.current = { score: 0, feedback: [], visible: 0 }
        setInPose(false)
        return
      }
      const res = analyzePose(currentPose, lms)
      analysisRef.current = res
      setScore(res.score)
      setFeedback(res.feedback)
      setInPose(res.inPosition)
    }, 250)
    return () => clearInterval(iv)
  }, [phase, cameraOn, currentPose])

  // ---------- Timer ----------
  useEffect(() => {
    if (phase !== 'active') return
    setElapsed(0)
    timerRef.current = setInterval(() => {
      setElapsed((e) => {
        const nxt = e + 0.1
        if (nxt >= (currentPose?.hold || 30) + 5) {
          clearInterval(timerRef.current)
          nextPoseRef.current()
        }
        return nxt
      })
    }, 100)
    return () => clearInterval(timerRef.current)
  }, [phase, currentPose?.id, currentPose?.hold])

  // total time
  useEffect(() => {
    if (phase !== 'active' && phase !== 'countdown' && phase !== 'transition') return
    const iv = setInterval(() => setElapsedTotal((e) => e + 1), 1000)
    return () => clearInterval(iv)
  }, [phase])

  // countdown effect
  useEffect(() => {
    if (phase !== 'countdown') return
    setCountdown(READY_DELAY / 1000)
    const iv = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1.1) {
          clearInterval(iv)
          setPhase('active')
          return 0
        }
        return c - 0.1
      })
    }, 100)
    return () => clearInterval(iv)
  }, [phase])

  // voice guidance
  useEffect(() => {
    if (!voiceOn) return
    if (phase === 'active' && currentPose) {
      const now = Date.now()
      if (now - lastSpeakRef.current > 2500) {
        lastSpeakRef.current = now
        speak(`${localize(currentPose.label, lang)}. ${localize(currentPose.cue, lang)}`, { lang, rate: settings?.voiceCoachSpeed || 1 })
      }
    }
    if (phase === 'transition' && currentPose && session[poseIdx + 1]) {
      speak(t('practice.next') + '...', { lang, rate: 1 })
    }
  }, [phase, currentPose, voiceOn, lang, poseIdx, session, settings?.voiceCoachSpeed, t])

  // Safety pause every 3 poses
  useEffect(() => {
    if (poseIdx > 0 && poseIdx % 3 === 0 && phase === 'active' && settings?.safetyReminders && !safetyPause) {
      setSafetyPause(true)
      speak(t('safety.title'), { lang })
    }
  }, [poseIdx, phase, settings?.safetyReminders, safetyPause, lang, t])

  const finishSession = useCallback(async () => {
    const logs = sessionLog.length ? sessionLog : []
    if (currentPose) {
      logs.push({ poseId: currentPose.id, score: analysisRef.current.score || 0, hold: elapsed, timestamp: Date.now() })
    }
    const avg = logs.length ? Math.round(logs.reduce((a, l) => a + l.score, 0) / logs.length) : 60
    const best = logs.length ? Math.max(...logs.map((l) => l.score)) : 60
    const minutes = Math.max(1, Math.round(elapsedTotal / 60))
    const xp = Math.round(minutes * 10 + avg * 0.5 + logs.length * 5)
    const date = new Date()
    const isMorning = date.getHours() < 8

    stopCamera()
    stopSpeaking()
    clearInterval(timerRef.current)
    setPhase('summary')

    await recordSession({
      durationMin: minutes,
      posesDone: logs.length,
      avgScore: avg,
      bestScore: best,
      xpEarned: xp,
      poseIds: logs.map((l) => l.poseId).filter(Boolean),
      isMorning,
      planMode: poseId ? 'free' : 'plan'
    })
    setSessionLog(logs)
    setFinalStats({ minutes, avg, best, poses: logs.length, xp })
  }, [sessionLog, currentPose, elapsed, elapsedTotal, stopCamera, recordSession, poseId])

  const nextPose = useCallback(() => {
    setSessionLog((log) => [...log, {
      poseId: currentPose?.id,
      score: analysisRef.current.score || 0,
      hold: Math.min(elapsed, currentPose?.hold || 30),
      timestamp: Date.now()
    }])
    if (poseIdx >= session.length - 1) {
      finishSession()
      return
    }
    setPoseIdx((i) => i + 1)
    setPhase('transition')
    setTimeout(() => setPhase('active'), 2500)
  }, [currentPose, elapsed, poseIdx, session.length, finishSession])

  const [finalStats, setFinalStats] = useState(null)

  const endEarly = useCallback(() => {
    setShowEndConfirm(false)
    const logs = sessionLog
    const minutes = Math.max(1, Math.round(elapsedTotal / 60))
    const avg = logs.length ? Math.round(logs.reduce((a, l) => a + l.score, 0) / logs.length) : 50
    const best = logs.length ? Math.max(...logs.map((l) => l.score)) : 50
    const xp = Math.round(minutes * 10 + avg * 0.5 + logs.length * 5)
    stopCamera()
    stopSpeaking()
    clearInterval(timerRef.current)
    recordSession({ durationMin: minutes, posesDone: logs.length, avgScore: avg, bestScore: best, xpEarned: xp, poseIds: logs.map((l) => l.poseId).filter(Boolean) })
    setFinalStats({ minutes, avg, best, poses: logs.length, xp })
    setPhase('summary')
  }, [sessionLog, elapsedTotal, stopCamera, recordSession])

  // ---------- Render ----------
  const toggleFullscreen = () => {
    if (fsMode) {
      document.exitFullscreen()
      setFsMode(false)
    } else {
      document.documentElement.requestFullscreen()
      setFsMode(true)
    }
  }

  // setup screen
  if (phase === 'setup') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6">
        <button onClick={() => navigate(-1)} className="btn-ghost mb-8 self-start"><ArrowLeft size={18} /> {t('common.back')}</button>
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-accent-600 to-skyaccent text-5xl shadow-glow breathing">🧘</div>
          <h1 className="font-display text-3xl font-extrabold text-white">{t('practice.title')}</h1>
          <p className="mt-2 text-slate-400">{t('practice.subtitle')}</p>
        </div>

        <div className="mt-8 grid w-full max-w-lg gap-3 sm:grid-cols-2">
          {session.slice(0, 6).map((p, i) => (
            <div key={p.id + i} className="card flex items-center gap-3 p-3">
              <span className="text-2xl">{p.icon}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{localize(p.label, lang)}</p>
                <p className="text-xs text-slate-500">{p.hold}s · {localize(p.sanskrit, lang)}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <AlertTriangle size={14} className="text-gold-400" /> {t('profile.healthDisclaimer')}
        </div>

        <button onClick={startCamera} disabled={modelLoading} className="btn-primary mt-8 w-full max-w-lg py-4 text-lg">
          {modelLoading ? <span className="flex items-center gap-2"><RefreshCw size={18} className="animate-spin" /> {t('practice.loadingModel')}</span> : <span className="flex items-center gap-2"><Camera size={20} /> {t('practice.startCamera')}</span>}
        </button>
        {cameraError === 'camera-error' && <p className="mt-3 text-sm text-coral">{t('practice.cameraPermission')}</p>}
        {cameraError === 'model-failed' && (
          <div className="mt-3 flex max-w-lg items-start gap-2 rounded-2xl border border-gold-400/40 bg-gold-400/10 p-3 text-sm text-gold-400">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{t('practice.cameraOff')} · Model: retry or check connection.</span>
          </div>
        )}
      </div>
    )
  }

  // summary screen
  if (phase === 'summary' && finalStats) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md text-center">
          <div className="mb-4 text-6xl">🎉</div>
          <h1 className="font-display text-3xl font-extrabold text-white">{t('practice.summary')}</h1>
          <p className="mt-1 text-slate-400">Namaste 🙏 {profile?.name || 'Yogi'}</p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { label: t('practice.totalTime'), value: `${finalStats.minutes}m`, icon: '⏱' },
              { label: t('practice.avgScore'), value: `${finalStats.avg}%`, icon: '🎯' },
              { label: t('practice.bestScore'), value: `${finalStats.best}%`, icon: '⭐' },
              { label: t('practice.posesDone'), value: finalStats.poses, icon: '🧘' }
            ].map((s) => (
              <div key={s.label} className="glass rounded-3xl p-4">
                <p className="text-2xl">{s.icon}</p>
                <p className="font-display text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-3xl bg-gradient-to-r from-accent-600/30 to-sage-600/30 p-5">
            <p className="text-sm text-slate-300">{t('practice.xpEarned')}</p>
            <p className="font-display text-4xl font-extrabold text-sage-400">+{finalStats.xp} XP</p>
          </div>

          <div className="mt-8 flex gap-3">
            <button onClick={() => setPhase('setup')} className="btn-ghost flex-1">{t('practice.again')}</button>
            <button onClick={() => navigate('/')} className="btn-primary flex-1">{t('practice.done')}</button>
          </div>
        </motion.div>
      </div>
    )
  }

  // live view
  return (
    <div className="flex h-screen flex-col bg-base-900">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={() => { setShowEndConfirm(true) }} className="btn-ghost px-3 py-2 text-sm"><ArrowLeft size={16} /> {t('common.back')}</button>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">{localize(currentPose?.label, lang)}</p>
          <p className="font-display text-sm font-bold text-white">{poseIdx + 1} / {session.length}</p>
        </div>
        <button onClick={toggleFullscreen} className="btn-ghost px-3 py-2 text-sm"><Maximize2 size={16} /></button>
      </div>

      {/* Camera area */}
      <div className="relative flex flex-1 items-center justify-center px-4">
        <div className="relative w-full max-w-2xl overflow-hidden rounded-4xl border border-white/10 bg-black" style={{ aspectRatio: '4/3' }}>
          <video
            ref={videoRef}
            playsInline muted
            className={`h-full w-full object-cover ${mirror ? '-scale-x-100' : ''}`}
          />
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />

          {!cameraOn && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-base-800/90 text-center">
              <CameraOff size={40} className="mb-3 text-slate-500" />
              <p className="text-slate-400">{t('practice.cameraOff')}</p>
            </div>
          )}

          {/* Countdown overlay */}
          <AnimatePresence>
            {phase === 'countdown' && (
              <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center bg-black/60">
                <motion.p key={Math.ceil(countdown)} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4 }} className="font-display text-8xl font-extrabold text-white">
                  {Math.ceil(countdown)}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Alignment ring */}
          {phase === 'active' && cameraOn && (
            <div className="absolute right-3 top-3 flex items-center gap-2">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-black/60 backdrop-blur">
                <div
                  className="absolute inset-1 rounded-full"
                  style={{ border: '3px solid', borderColor: score >= 80 ? '#a3e635' : score >= 50 ? '#fbbf24' : '#fb7185', borderRightColor: 'transparent', transform: `rotate(${score * 3.6}deg)`, transition: 'transform 0.3s' }}
                />
                <span className="font-display text-sm font-bold text-white">{score}%</span>
              </div>
            </div>
          )}

          {/* In pose indicator */}
          {phase === 'active' && inPose && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-sage-400/90 px-3 py-1.5 text-sm font-bold text-base-900">
              <Check size={16} /> {t('practice.perfect')}
            </motion.div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="glass-strong mx-auto mb-4 w-full max-w-2xl rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => setMirror((m) => !m)} className={`btn-ghost px-3 py-1.5 text-xs ${mirror ? 'text-accent-400' : ''}`}>🪞 {t('practice.mirror')}</button>
            <button onClick={() => setVoiceOn((v) => !v)} className={`btn-ghost px-3 py-1.5 text-xs ${voiceOn ? 'text-accent-400' : ''}`}>
              {voiceOn ? <Mic size={14} className="mr-1 inline" /> : <MicOff size={14} className="mr-1 inline" />} {t('practice.voiceGuide')}
            </button>
          </div>
          <div className="text-sm font-semibold text-white">
            {Math.max(0, (currentPose?.hold || 30) + 5 - elapsed).toFixed(0)}s
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-accent-500 to-skyaccent transition-all" style={{ width: `${Math.min(100, (elapsed / ((currentPose?.hold || 30) + 5)) * 100)}%` }} />
        </div>

        {/* Feedback */}
        <div className="mb-3 min-h-[40px]">
          {phase === 'active' && feedback.length > 0 ? (
            <div className="flex items-start gap-2 rounded-xl bg-coral/10 px-3 py-2 text-sm text-coral-400">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{localize(feedback[0], lang)}</span>
            </div>
          ) : phase === 'active' ? (
            <div className="flex items-center gap-2 rounded-xl bg-sage-600/10 px-3 py-2 text-sm text-sage-400">
              <Check size={16} className="shrink-0" /> {localize(currentPose?.label, lang)} · {t('practice.score')}: {score}%
            </div>
          ) : phase === 'transition' ? (
            <div className="flex items-center justify-center gap-2 py-2 text-sm text-slate-300">
              <span className="breathing inline-block h-3 w-3 rounded-full bg-skyaccent" /> {t('practice.switchSide')}{localize(session[poseIdx + 1]?.label, lang)}
            </div>
          ) : null}
        </div>

        {safetyPause && phase === 'active' && (
          <div className="mb-3 rounded-2xl border border-gold-400/40 bg-gold-400/10 p-4 text-center">
            <p className="font-semibold text-gold-400">{t('safety.title')}</p>
            <p className="mt-1 text-xs text-slate-300">💧 {t('profile.healthDisclaimer')}</p>
            <button onClick={() => setSafetyPause(false)} className="mt-2 text-sm font-semibold text-gold-400 underline">{t('common.continue')}</button>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={() => setShowEndConfirm(true)} className="btn-ghost flex-1 text-coral-400">{t('practice.endSession')}</button>
          <button onClick={nextPose} className="btn-primary flex-1">{poseIdx >= session.length - 1 ? t('practice.done') : t('practice.next')}</button>
        </div>
      </div>

      <Modal open={showEndConfirm} onClose={() => setShowEndConfirm(false)} title={t('practice.endSession')}>
        <p className="mb-5 text-sm text-slate-300">{t('practice.endConfirm')}</p>
        <div className="flex gap-3">
          <button onClick={() => setShowEndConfirm(false)} className="btn-ghost flex-1">{t('common.cancel')}</button>
          <button onClick={endEarly} className="btn-primary flex-1">{t('common.continue')}</button>
        </div>
      </Modal>
    </div>
  )
}
