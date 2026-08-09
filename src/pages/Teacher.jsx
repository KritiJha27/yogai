import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, Square, Bot, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { aiTeacherReply } from '../lib/ai'
import { speak, startListening, stopListening, RECOGNITION_SUPPORTED, VOICE_SUPPORTED, initVoices } from '../lib/voice'

export default function Teacher() {
  const { t, i18n } = useTranslation()
  const { profile, settings, sessions } = useApp()
  const lang = i18n.language
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [listening, setListening] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    initVoices()
    const greetings = {
      en: `Namaste ${profile?.name || 'Yogi'} 🙏 I'm your AI yoga teacher. Ask me anything about poses, plans, or today's practice.`,
      hi: `नमस्ते ${profile?.name || 'योगी'} 🙏 मैं आपका AI योग गुरु हूँ। किसी भी आसन या अभ्यास के बारे में पूछिए।`,
      es: `Namaste ${profile?.name || 'Yogi'} 🙏 Soy tu maestro de yoga IA. Pregúntame lo que quieras.`,
      fr: `Namaste ${profile?.name || 'Yogi'} 🙏 Je suis votre professeur de yoga IA.`,
      de: `Namaste ${profile?.name || 'Yogi'} 🙏 Ich bin dein KI-Yogalehrer.`
    }
    setMessages([{ role: 'ai', text: greetings[lang] || greetings.en, time: Date.now() }])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, thinking])

  const send = async (text) => {
    const clean = text.trim()
    if (!clean || thinking) return
    const userMsg = { role: 'user', text: clean, time: Date.now() }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setThinking(true)
    try {
      const reply = await aiTeacherReply({
        message: clean,
        context: { profile, settings, sessions },
        lang,
        apiKey: settings?.apiKey
      })
      setMessages((m) => [...m, { role: 'ai', text: reply, time: Date.now() }])
      if (VOICE_SUPPORTED) speak(reply, { lang, rate: settings?.voiceCoachSpeed || 1 })
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: '🙏', time: Date.now() }])
    } finally {
      setThinking(false)
    }
  }

  const toggleListen = () => {
    if (listening) {
      stopListening()
      setListening(false)
      return
    }
    const ok = startListening({
      lang,
      onResult: ({ interim, final }) => {
        if (final) {
          setInput(final)
          stopListening()
          setListening(false)
          send(final)
        } else {
          setInput(interim)
        }
      },
      onError: () => setListening(false),
      onEnd: () => setListening(false)
    })
    if (ok) setListening(true)
  }

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-600 to-skyaccent"><Bot size={22} className="text-white" /></div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white">{t('teacher.title')}</h1>
            <p className="flex items-center gap-1 text-xs text-slate-400"><span className="h-1.5 w-1.5 rounded-full bg-sage-400" /> {t('teacher.subtitle')}</p>
          </div>
        </div>
        <button onClick={() => setMessages((m) => m.slice(0, 1))} className="btn-ghost px-3 py-2 text-sm"><Trash2 size={15} /> {t('teacher.clear')}</button>
      </div>

      <div className="mt-4 flex-1 space-y-4 overflow-y-auto rounded-3xl p-4">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] rounded-3xl px-4 py-3 ${m.role === 'user' ? 'bg-accent-600 text-white' : 'glass text-slate-200'}`}>
                {m.role === 'ai' && <p className="mb-1 text-xs font-semibold text-accent-400">🧘 YogAI</p>}
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
              </div>
            </motion.div>
          ))}
          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="glass flex items-center gap-2 rounded-3xl px-4 py-3">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-accent-400" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-skyaccent" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-sage-400" style={{ animationDelay: '300ms' }} />
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      <div className="mt-2">
        {listening && (
          <div className="mb-2 flex items-center gap-2 rounded-2xl bg-coral-400/10 px-4 py-2 text-sm text-coral-400">
            <span className="relative flex h-2.5 w-2.5"><span className="absolute h-full w-full animate-ping rounded-full bg-coral-400 opacity-75" /><span className="h-2.5 w-2.5 rounded-full bg-coral-400" /></span>
            {t('teacher.listen')}
          </div>
        )}
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
            rows={2}
            placeholder={t('teacher.placeholder')}
            className="input flex-1 resize-none"
          />
          <div className="flex flex-col gap-2">
            <button onClick={toggleListen} className={`btn-ghost p-3 ${listening ? 'bg-coral-400/20 text-coral-400' : ''}`} title={t('teacher.startVoice')}>
              {listening ? <Square size={18} /> : <Mic size={18} />}
            </button>
            <button onClick={() => send(input)} className="btn-primary p-3"><Send size={18} /></button>
          </div>
        </div>
        {!RECOGNITION_SUPPORTED && <p className="mt-1 text-center text-[10px] text-slate-600">{t('teacher.startVoice')}</p>}
      </div>
    </div>
  )
}
