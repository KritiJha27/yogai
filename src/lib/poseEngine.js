import { POSES } from '../data/poses'
import { angle3 } from './landmarks'

// Feedback message templates for check names.
export const FEEDBACK_KEYS = {
  elbow_extend: { en: 'Straighten your elbows', hi: 'अपनी कोहनियाँ सीधी करें', es: 'Endereza los codos', fr: 'Tendez les coudes', de: 'Streck deine Ellbogen' },
  knee_straight: { en: 'Straighten your knees', hi: 'अपने घुटने सीधे करें', es: 'Endereza las rodillas', fr: 'Tendez les genoux', de: 'Streck deine Knie' },
  knee_bend_90: { en: 'Bend your knee to 90 degrees', hi: 'घुटने को 90 डिग्री मोड़ें', es: 'Dobla la rodilla a 90 grados', fr: 'Pliez le genou à 90 degrés', de: 'Beuge dein Knie auf 90 Grad' },
  hip_high: { en: 'Lift your hips higher', hi: 'कूल्हों को ऊपर उठाएँ', es: 'Eleva más las caderas', fr: 'Soulevez davantage les hanches', de: 'Heb deine Hüfte höher' },
  hip_flat: { en: 'Lift your hips toward the ceiling', hi: 'कूल्हों को छत की ओर उठाएँ', es: 'Levanta las caderas hacia el techo', fr: 'Soulevez les hanches vers le plafond', de: 'Hebe deine Hüfte Richtung Decke' },
  hip_flat2: { en: 'Keep your hips level and flat', hi: 'कूल्हों को समतल रखें', es: 'Mantén las caderas niveladas', fr: 'Gardez les hanches alignées', de: 'Halte deine Hüfte waagerecht' },
  shoulder_stacked: { en: 'Stack your hips over your standing leg', hi: 'कूल्हों को खड़े पैर के ऊपर रखें', es: 'Alinea las caderas sobre la pierna', fr: 'Alignez les hanches sur la jambe', de: 'Staple deine Hüfte über dem Standbein' },
  shoulder_stack2: { en: 'Keep your shoulders over your wrists', hi: 'कंधों को कलाइयों के ऊपर रखें', es: 'Mantén hombros sobre muñecas', fr: 'Gardez les épaules au-dessus des poignets', de: 'Halte die Schultern über den Handgelenken' },
  shoulder_straight: { en: 'Level your shoulders', hi: 'कंधों को सीधा रखें', es: 'Nivela los hombros', fr: 'Nivelez les épaules', de: 'Richte deine Schultern aus' },
  elbow_bend_arm: { en: 'Bend your elbows more, knees on arms', hi: 'कोहनियाँ और मोड़ें, घुटने बाजू पर', es: 'Dobla más los codos', fr: 'Pliez davantage les coudes', de: 'Beuge die Ellbogen mehr' },
  default: { en: 'Adjust your posture', hi: 'अपनी मुद्रा सुधारें', es: 'Ajusta tu postura', fr: 'Ajustez votre posture', de: 'Korrigiere deine Haltung' }
}

function angleFromJoints(landmarks, joints) {
  const [a, b, c] = joints
  const pa = landmarks[a]
  const pb = landmarks[b]
  const pc = landmarks[c]
  if (!pa || !pb || !pc) return null
  if (pa.visibility < 0.3 || pb.visibility < 0.3 || pc.visibility < 0.3) return null
  return angle3(pa, pb, pc)
}

// Evaluate a single pose against current landmarks.
export function analyzePose(pose, landmarks) {
  if (!pose || !landmarks) return { score: 0, feedback: [], inPosition: false, ready: false }

  const required = []
  pose.checks.forEach((c) => c.joints.forEach((j) => required.push(j)))
  const unique = [...new Set(required)]
  let visible = 0
  for (const i of unique) {
    if (landmarks[i] && landmarks[i].visibility > 0.45) visible++
  }
  const visibility = unique.length ? visible / unique.length : 0.6

  let score = 0
  let inPosition = true
  const feedback = []
  const valid = []
  const tolerance = 20 // degrees of tolerance around target range

  for (const check of pose.checks) {
    const ang = angleFromJoints(landmarks, check.joints)
    if (ang === null) {
      inPosition = false
      continue
    }
    valid.push(ang)
    const [min, max] = check.target
    if (ang >= min - tolerance && ang <= max + tolerance) {
      score += 1
    } else {
      inPosition = false
      const key = FEEDBACK_KEYS[check.name] || FEEDBACK_KEYS.default
      feedback.push(key)
    }
  }

  const passRatio = valid.length ? score / valid.length : 0
  const matchScore = Math.round((passRatio * 0.85 + visibility * 0.15) * 100)

  return {
    score: Math.max(0, Math.min(100, matchScore)),
    feedback,
    inPosition: inPosition && valid.length > 0,
    visible: Math.round(visibility * 100),
    angles: valid
  }
}

// Determine which pose in a sequence the user is closest to performing.
export function bestMatchingPose(landmarks, poseIds) {
  let best = null
  let bestScore = -1
  for (const id of poseIds) {
    const pose = POSES.find((p) => p.id === id)
    if (!pose) continue
    const res = analyzePose(pose, landmarks)
    if (res.score > bestScore) {
      bestScore = res.score
      best = { pose, res }
    }
  }
  return best
}
