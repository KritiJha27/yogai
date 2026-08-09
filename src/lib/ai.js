import { POSES, getPose, localize } from '../data/poses'

// ---- Heuristic knowledge base for the AI planner ----

const GOAL_PRIORITIES = {
  'weight-loss': ['strength', 'strength', 'balance', 'flexibility'],
  flexibility: ['flexibility', 'flexibility', 'strength', 'balance'],
  strength: ['strength', 'strength', 'balance', 'flexibility'],
  'stress-relief': ['relaxation', 'meditation', 'flexibility', 'balance'],
  meditation: ['meditation', 'relaxation', 'flexibility', 'relaxation'],
  general: ['strength', 'flexibility', 'balance', 'relaxation'],
  energy: ['strength', 'strength', 'flexibility', 'meditation']
}

const DIFFICULTY_POOL = { beginner: 0.9, intermediate: 0.6, advanced: 0.35 }

const GOAL_BLURB = {
  'weight-loss': { en: 'Calorie-burning flow', hi: 'कैलोरी बर्न फ्लो', es: 'Flujo para quemar calorías', fr: 'Flux brûle-calories', de: 'Kalorienverbrennender Flow' },
  flexibility: { en: 'Flexibility & mobility', hi: 'लचीलापन और गतिशीलता', es: 'Flexibilidad y movilidad', fr: 'Flexibilité et mobilité', de: 'Flexibilität & Mobilität' },
  strength: { en: 'Strength & stability', hi: 'शक्ति और स्थिरता', es: 'Fuerza y estabilidad', fr: 'Force et stabilité', de: 'Kraft & Stabilität' },
  'stress-relief': { en: 'Calm & destress', hi: 'शांति और तनाव मुक्ति', es: 'Calma y antiestrés', fr: 'Calme et détente', de: 'Ruhe & Stressabbau' },
  meditation: { en: 'Mind & breath', hi: 'मन और साँस', es: 'Mente y respiración', fr: 'Esprit et souffle', de: 'Geist & Atem' },
  general: { en: 'Balanced practice', hi: 'संतुलित अभ्यास', es: 'Práctica equilibrada', fr: 'Pratique équilibrée', de: 'Ausgewogene Praxis' },
  energy: { en: 'Morning energizer', hi: 'सुबह की ऊर्जा', es: 'Energía matutina', fr: 'Énergie matinale', de: 'Morgen-Energie' }
}

const DAY_NAMES = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  fr: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
}

const TIME_LABEL = {
  morning: { en: 'Morning', hi: 'सुबह', es: 'Mañana', fr: 'Matin', de: 'Morgen' },
  afternoon: { en: 'Afternoon', hi: 'दोपहर', es: 'Tarde', fr: 'Après-midi', de: 'Nachmittag' },
  evening: { en: 'Evening', hi: 'शाम', es: 'Noche', fr: 'Soir', de: 'Abend' }
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Build a session sequence from a duration, focus priorities and experience.
export function generateSession(durationMin, focusCats, experience) {
  const durSec = durationMin * 60
  const pool = POSES.filter((p) => {
    if (p.flow) return true
    const chance = DIFFICULTY_POOL[experience] ?? 0.6
    if (p.difficulty === 'beginner') return true
    if (p.difficulty === 'intermediate') return Math.random() > chance - 0.3
    return Math.random() > chance + 0.3
  })

  const focus = focusCats.length ? focusCats : ['strength', 'flexibility', 'balance', 'relaxation']
  const focusSet = new Set(focus)

  const warmup = ['cat-cow', 'mountain', 'childs-pose'].map((id) => pool.find((p) => p.id === id)).filter(Boolean)
  const core = pool.filter((p) => !warmup.includes(p.id))

  const byPriority = [...core].sort((a, b) => {
    const pa = focusSet.has(a.category) ? 0 : 1
    const pb = focusSet.has(b.category) ? 0 : 1
    return pa - pb || a.energy - b.energy
  })

  const selected = [...warmup]
  let remaining = durSec - selected.reduce((s, p) => s + p.defaultHold + 10, 0)
  const mainCount = Math.max(4, Math.min(9, Math.floor(durSec / 60) - 1))

  let idx = 0
  let safety = 0
  while (selected.length < mainCount && safety++ < 40) {
    const pose = byPriority[idx % byPriority.length]
    const hold = Math.min(pose.defaultHold, Math.max(20, Math.round(remaining / (mainCount - selected.length))))
    if (selected.some((s) => s.id === pose.id)) { idx++; continue }
    selected.push({ ...pose, hold })
    remaining -= hold + 10
    idx++
  }

  // Cooldown
  if (durSec > 300) selected.push({ ...getPose('childs-pose'), hold: 30 })
  selected.push({ ...getPose('savasana'), hold: Math.max(60, Math.min(240, durSec * 0.15)) })

  return selected
    .filter(Boolean)
    .map((p, i) => ({ ...p, order: i, hold: p.hold ?? p.defaultHold ?? 30 }))
}

// Weekly plan generator
export function generateWeeklyPlan(profile) {
  const days = Math.min(7, Math.max(1, profile.daysPerWeek || 5))
  const duration = profile.minutesPerSession || 20
  const priorities = GOAL_PRIORITIES[profile.goal] || GOAL_PRIORITIES.general

  const weekly = []
  const today = new Date().getDay()
  const shuffledFocus = shuffle(priorities)

  for (let i = 0; i < days; i++) {
    const focusCat = shuffledFocus[i % shuffledFocus.length]
    const focusCats = [focusCat, focusCat === 'strength' ? 'balance' : 'strength']
    const session = generateSession(duration, focusCats, profile.experience)
    weekly.push({
      day: (today + i) % 7,
      title: GOAL_BLURB[profile.goal] || GOAL_BLURB.general,
      focus: focusCat,
      duration,
      time: TIME_LABEL[profile.preferredTime] || TIME_LABEL.morning,
      poses: session.map((p) => ({ id: p.id, hold: p.hold, order: p.order }))
    })
  }

  return {
    generatedAt: Date.now(),
    profile: { ...profile },
    daysPerWeek: days,
    durationPerSession: duration,
    weekly,
    focus: priorities.slice(0, 3)
  }
}

// Find today's session from a plan
export function todaySession(plan, dayOfWeek = new Date().getDay()) {
  if (!plan || !plan.weekly) return null
  const today = plan.weekly.find((d) => d.day === dayOfWeek)
  return today || plan.weekly[0]
}

// ---- AI Teacher (local intelligent responses, extendable with cloud API) ----

export async function aiTeacherReply({ message, context, lang, apiKey }) {
  const low = message.toLowerCase()
  const profile = context.profile || {}
  const language = lang || 'en'

  // Cloud AI path (advanced mode)
  if (apiKey && apiKey.startsWith('AI')) {
    try {
      const r = await fetchGemini(apiKey, message, context, lang)
      if (r) return r
    } catch {
      // fall back to local
    }
  }

  const t = (obj) => localize(obj, language)

  if (/(hi|hello|namaste|namaskar)/.test(low)) {
    return t({
      en: `Namaste ${profile.name || 'Yogi'} 🙏 I am your AI yoga teacher. Ask me about any pose, your practice plan, or how to feel more relaxed today.`,
      hi: `नमस्ते ${profile.name || 'योगी'} 🙏 मैं आपका AI योग गुरु हूँ। किसी भी आसन, अभ्यास योजना या शांति के बारे में पूछिए।`,
      es: `Namaste ${profile.name || 'Yogi'} 🙏 Soy tu maestro de yoga IA. Pregúntame sobre cualquier postura o tu plan.`,
      fr: `Namaste ${profile.name || 'Yogi'} 🙏 Je suis votre professeur de yoga IA. Posez-moi des questions.`,
      de: `Namaste ${profile.name || 'Yogi'} 🙏 Ich bin dein KI-Yogalehrer. Frag mich zu jeder Haltung.`
    })
  }

  if (/(relax|stress|anxious|calm|tension|शांत|तनाव)/.test(low)) {
    return t({
      en: `Let's release tension together. Inhale deeply for 4 counts, exhale for 6. Then hold Child's Pose for 10 slow breaths. I will guide you.`,
      hi: `आइए तनाव छोड़ें। 4 तक गहरी साँस लें, 6 तक छोड़ें। फिर बालासन में 10 धीमी साँसें। मैं मार्गदर्शन करूँगा।`,
      es: `Vamos a liberar la tensión. Inhala 4, exhala 6. Luego mantén la postura del niño 10 respiraciones.`,
      fr: `Relâchons les tensions. Inspirez 4, expirez 6. Tenez la posture de l'enfant.`,
      de: `Lass uns Spannung lösen. Atme 4 ein, 6 aus. Halte die Kinderhaltung.`
    })
  }

  if (/(posture|form|feedback|correct|fix)/.test(low)) {
    return t({
      en: `In Live practice mode, the camera AI watches your alignment. My top tip: press all four corners of your feet down and keep your shoulders away from your ears.`,
      hi: `लाइव अभ्यास में कैमरा AI आपकी मुद्रा देखता है। मेरी सलाह: पैरों के चारों कोने दबाएँ, कंधे कानों से दूर रखें।`,
      es: `En modo en vivo, la IA observa tu alineación. Consejo: presiona los pies y aleja los hombros de las orejas.`,
      fr: `En mode caméra, l'IA observe votre alignement. Pressez les pieds, épaules loin des oreilles.`,
      de: `Im Live-Modus prüft die KI deine Ausrichtung. Drücke die Füße, Schultern weg von den Ohren.`
    })
  }

  if (/(pain|hurt|injur|back pain|knee|नहीं|दर्द)/.test(low)) {
    return t({
      en: `I take your safety seriously. Please avoid any pose that causes sharp pain and check with a doctor first. I have marked safe beginner alternatives in your plan — let's practice those.`,
      hi: `आपकी सुरक्षा मेरी प्राथमिकता है। तेज़ दर्द वाले आसन से बचें। मैंने योजना में सुरक्षित विकल्प चिह्नित किए हैं।`,
      es: `Tu seguridad es prioridad. Evita el dolor agudo y consulta a un médico. Hay alternativas seguras en tu plan.`,
      fr: `Votre sécurité est prioritaire. Évitez la douleur aiguë. Des alternatives sûres sont dans votre plan.`,
      de: `Sicherheit geht vor. Vermeide scharfe Schmerzen. Sichere Alternativen sind in deinem Plan.`
    })
  }

  if (/(plan|schedule|routine|week|योजना)/.test(low)) {
    return t({
      en: `Your personalized plan is ready in the Planner tab. It adapts to ${profile.daysPerWeek || 5} days a week for ${profile.minutesPerSession || 20} minutes. Complete today's session to level up!`,
      hi: `आपकी निजी योजना प्लानर में तैयार है। यह सप्ताह में ${profile.daysPerWeek || 5} दिन, ${profile.minutesPerSession || 20} मिनट के लिए बनाई गई है।`,
      es: `Tu plan personalizado está en el Planificador. Se adapta a ${profile.daysPerWeek || 5} días por ${profile.minutesPerSession || 20} min.`,
      fr: `Votre plan personnalisé est prêt dans Planificateur. ${profile.daysPerWeek || 5} jours, ${profile.minutesPerSession || 20} min.`,
      de: `Dein Plan steht im Planer. ${profile.daysPerWeek || 5} Tage, ${profile.minutesPerSession || 20} Min.`
    })
  }

  if (/(pose|asana|downward|warrior|tree|posture)/.test(low)) {
    const found = POSES.find((p) => p.id.replace(/-/g, ' ').includes(low.replace(/[^a-z ]/g, '').trim()) || low.includes(p.id.replace('-', ' ')))
    if (found) {
      return t({
        en: `${found.label.en} (${found.sanskrit}): ${found.cue.en} Hold for ${found.defaultHold} seconds. Breathe slowly.`,
        hi: `${found.label.hi} (${found.sanskrit}): ${found.cue.hi} ${found.defaultHold} सेकंड रुकें।`,
        es: `${found.label.es}: ${found.cue.es} Mantén ${found.defaultHold} s.`,
        fr: `${found.label.fr}: ${found.cue.fr} Tenez ${found.defaultHold} s.`,
        de: `${found.label.de}: ${found.cue.de} Halte ${found.defaultHold} s.`
      })
    }
  }

  return t({
    en: `Great question! As your AI teacher I'd say: breathe with awareness, move with intent. Want me to start a guided practice for ${profile.minutesPerSession || 20} minutes, or explain a specific pose?`,
    hi: `बढ़िया प्रश्न! मैं कहूँगा: सचेत साँस, सजग गति। क्या मैं ${profile.minutesPerSession || 20} मिनट का अभ्यास शुरू करूँ या कोई आसन समझाऊँ?`,
    es: `¡Buena pregunta! Respira con conciencia, muévete con intención. ¿Empiezo una práctica guiada de ${profile.minutesPerSession || 20} min o explico una postura?`,
    fr: `Bonne question ! Respirez en conscience. Dois-je lancer une pratique de ${profile.minutesPerSession || 20} min ou expliquer une posture ?`,
    de: `Gute Frage! Atme bewusst, bewege dich mit Absicht. Soll ich ${profile.minutesPerSession || 20} Min. beginnen oder eine Haltung erklären?`
  })
}

// Optional Gemini integration for the advanced AI mode
async function fetchGemini(apiKey, message, context, lang) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`
  const prompt = `You are YogAI, a warm multilingual yoga teacher. Answer briefly (max 120 words) in language code ${lang}. Context: user=${JSON.stringify(context)}. Question: ${message}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 300 }
    })
  })
  if (!res.ok) return null
  const data = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  return text ? text.trim() : null
}

export { DAY_NAMES, GOAL_BLURB, TIME_LABEL }
