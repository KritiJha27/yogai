// Voice AI Coach: text-to-speech and speech-to-text wrappers.

const VOICE_LANG_MAP = {
  en: 'en-US',
  hi: 'hi-IN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE'
}

export const VOICE_SUPPORTED = typeof window !== 'undefined' && ('speechSynthesis' in window)
export const RECOGNITION_SUPPORTED = typeof window !== 'undefined' && 'webkitSpeechRecognition' in window

let recognition = null

export function pickVoice(lang) {
  const code = VOICE_LANG_MAP[lang] || 'en-US'
  const voices = window.speechSynthesis.getVoices()
  const preferred = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === code.toLowerCase())
  if (!preferred.length) return null
  // Prefer a female natural voice for a friendly coach feel
  const natural = preferred.find((v) => /female|natural|google|samantha|aria/i.test(v.name))
  return natural || preferred[0]
}

export function speak(text, { lang = 'en', rate = 1, onEnd } = {}) {
  if (!VOICE_SUPPORTED) return false
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  const voice = pickVoice(lang)
  if (voice) utter.voice = voice
  utter.lang = (voice && voice.lang) || VOICE_LANG_MAP[lang] || 'en-US'
  utter.rate = rate
  utter.pitch = 1
  if (onEnd) utter.onend = onEnd
  window.speechSynthesis.speak(utter)
  return true
}

export function stopSpeaking() {
  if (VOICE_SUPPORTED) window.speechSynthesis.cancel()
}

export function initVoices() {
  if (!VOICE_SUPPORTED) return
  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.addEventListener('voiceschanged', () => {}, { once: true })
    window.speechSynthesis.getVoices()
  }
}

// Speech recognition (Web Speech API). Callback receives transcript.
export function startListening({ lang = 'en', onResult, onEnd, onError } = {}) {
  if (!RECOGNITION_SUPPORTED) {
    if (onError) onError(new Error('Speech recognition not supported'))
    return false
  }
  const SR = window.webkitSpeechRecognition || window.SpeechRecognition
  recognition = new SR()
  recognition.lang = VOICE_LANG_MAP[lang] || 'en-US'
  recognition.interimResults = true
  recognition.continuous = false
  recognition.maxAlternatives = 1
  recognition.onresult = (e) => {
    let interim = ''
    let final = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const transcript = e.results[i][0].transcript
      if (e.results[i].isFinal) final += transcript
      else interim += transcript
    }
    onResult && onResult({ final, interim })
  }
  recognition.onend = () => { recognition = null; onEnd && onEnd() }
  recognition.onerror = (e) => { onError && onError(e) }
  recognition.start()
  return true
}

export function stopListening() {
  if (recognition) {
    try { recognition.stop() } catch { /* noop */ }
    recognition = null
  }
}
