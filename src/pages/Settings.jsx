import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ShieldCheck, Trash2, Cpu, Languages, Volume2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { SUPPORTED_LANGS } from '../i18n'
import { Toggle, Modal } from '../components/ui'
import { initVoices, speak } from '../lib/voice'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const { settings, updateSettings, changeLanguage, resetAll } = useApp()
  const [apiKey, setApiKey] = useState(settings?.apiKey || '')
  const [confirmClear, setConfirmClear] = useState(false)
  const [saved, setSaved] = useState(false)

  const lang = i18n.language

  const testVoice = (code) => {
    initVoices()
    const sample = { en: 'Hello, I am your yoga coach.', hi: 'नमस्ते, मैं आपकी योग गुरु हूँ।', es: 'Hola, soy tu entrenador de yoga.', fr: 'Bonjour, je suis votre coach de yoga.', de: 'Hallo, ich bin dein Yoga-Coach.' }
    speak(sample[code] || sample.en, { lang: code })
  }

  const saveKey = async () => {
    await updateSettings({ apiKey })
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-white">{t('settings.title')}</h1>
        <p className="text-sm text-slate-400">{t('app.tagline')}</p>
      </div>

      {/* Language */}
      <section className="card">
        <div className="mb-4 flex items-center gap-2">
          <Languages size={18} className="text-accent-400" />
          <h2 className="section-title">{t('settings.language')}</h2>
          <span className="ml-auto text-xs text-slate-500">{t('settings.languageHint')}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {SUPPORTED_LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => { changeLanguage(l.code); testVoice(l.code) }}
              className={`chip justify-center py-3 text-sm ${lang === l.code ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
            >
              <span className="text-base">{l.flag}</span> {l.name}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <Volume2 size={14} /> {t('settings.voiceSpeed')}: {t('common.ready')}
        </div>
      </section>

      {/* Voice + UX settings */}
      <section className="card">
        <h2 className="section-title mb-2">{t('settings.voiceCoach')}</h2>
        <Toggle checked={settings?.voiceCoach} onChange={(v) => updateSettings({ voiceCoach: v })} label={t('settings.voiceCoach')} hint={t('settings.voiceCoachHint')} />
        <Toggle checked={settings?.soundEffects} onChange={(v) => updateSettings({ soundEffects: v })} label={t('settings.soundEffects')} />
        <Toggle checked={settings?.cameraOn} onChange={(v) => updateSettings({ cameraOn: v })} label={t('settings.cameraDefault')} />
        <Toggle checked={settings?.mirrorView} onChange={(v) => updateSettings({ mirrorView: v })} label={t('settings.mirrorView')} />
        <Toggle checked={settings?.safetyReminders} onChange={(v) => updateSettings({ safetyReminders: v })} label={t('settings.safetyReminders')} hint={t('settings.safetyRemindersHint')} />
        <div className="mt-4 flex items-center gap-3">
          <p className="text-xs text-slate-400">{t('settings.voiceSpeed')}</p>
          <input
            type="range" min="0.6" max="1.4" step="0.1"
            value={settings?.voiceCoachSpeed || 1}
            onChange={(e) => updateSettings({ voiceCoachSpeed: parseFloat(e.target.value) })}
            className="flex-1 accent-accent-500"
          />
          <span className="text-sm font-semibold text-white">{settings?.voiceCoachSpeed || 1}×</span>
        </div>
      </section>

      {/* Advanced AI */}
      <section className="card">
        <div className="mb-3 flex items-center gap-2">
          <Cpu size={18} className="text-sage-400" />
          <h2 className="section-title">{t('settings.advanced')}</h2>
        </div>
        <p className="mb-2 text-xs text-slate-500">{t('settings.apiKeyHint')}</p>
        <input type="password" className="input" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="AIza…" />
        <button onClick={saveKey} className="btn-primary mt-3 w-full">{saved ? '✓ ' + t('common.save') : t('common.save')}</button>
      </section>

      {/* Privacy */}
      <section className="card">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck size={18} className="text-skyaccent-400" />
          <h2 className="section-title">{t('settings.privacy')}</h2>
        </div>
        <p className="text-sm text-slate-400">{t('settings.privacyNote')}</p>
      </section>

      {/* Danger zone */}
      <section className="card border-coral/30">
        <h2 className="section-title mb-2 text-coral">{t('settings.clearData')}</h2>
        <button onClick={() => setConfirmClear(true)} className="btn-ghost w-full border-coral/40 text-coral-400"><Trash2 size={18} /> {t('settings.clearData')}</button>
      </section>

      <p className="text-center text-xs text-slate-600">{t('settings.about')} · {t('settings.version')} · ❤️</p>

      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title={t('settings.clearData')}>
        <p className="mb-5 text-sm text-slate-300">{t('settings.clearConfirm')}</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmClear(false)} className="btn-ghost flex-1">{t('common.cancel')}</button>
          <button onClick={resetAll} className="btn-primary flex-1 bg-coral-600 hover:bg-coral-400">{t('common.yes')}</button>
        </div>
      </Modal>
    </div>
  )
}
