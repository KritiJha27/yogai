// MediaPipe Pose landmark index reference and geometry helpers.
// https://storage.googleapis.com/mediapipe-assets/pose_landmark_index.png

export const LM = {
  NOSE: 0,
  L_SHOULDER: 11,
  R_SHOULDER: 12,
  L_ELBOW: 13,
  R_ELBOW: 14,
  L_WRIST: 15,
  R_WRIST: 16,
  L_HIP: 23,
  R_HIP: 24,
  L_KNEE: 25,
  R_KNEE: 26,
  L_ANKLE: 27,
  R_ANKLE: 28,
  L_HEEL: 29,
  R_HEEL: 30,
  L_FOOT: 31,
  R_FOOT: 32
}

export function getLandmark(landmarks, idx) {
  return landmarks && landmarks[idx]
    ? { x: landmarks[idx].x, y: landmarks[idx].y, z: landmarks[idx].z, v: landmarks[idx].visibility }
    : null
}

// Angle at the middle joint of three landmarks (degrees).
export function angle3(a, b, c) {
  if (!a || !b || !c) return null
  const v1 = { x: a.x - b.x, y: a.y - b.y }
  const v2 = { x: c.x - b.x, y: c.y - b.y }
  const dot = v1.x * v2.x + v1.y * v2.y
  const mag1 = Math.hypot(v1.x, v1.y)
  const mag2 = Math.hypot(v2.x, v2.y)
  if (!mag1 || !mag2) return null
  let ang = (Math.acos(Math.max(-1, Math.min(1, dot / (mag1 * mag2)))) * 180) / Math.PI
  return Math.round(ang)
}

// Normalize two landmarks into a fixed coordinate space (centered on pelvis, scaled to torso).
export function normalizePair(a, b, centerA, centerB) {
  if (!a || !b) return null
  const cx = (centerA.x + centerB.x) / 2
  const cy = (centerA.y + centerB.y) / 2
  const dx = a.x - b.x
  const dy = a.y - b.y
  const len = Math.hypot(dx, dy)
  const torso = Math.hypot(centerA.x - centerB.x, centerA.y - centerB.y) || 1
  const scale = len / torso
  const dxNorm = (a.x - b.x) / torso
  const dyNorm = (a.y - b.y) / torso
  return { cx, cy, dx, dy, len, scale, dxNorm, dyNorm, angle: (Math.atan2(dy, dx) * 180) / Math.PI }
}

export function dist(a, b) {
  if (!a || !b) return null
  return Math.hypot(a.x - b.x, a.y - b.y)
}

// Current visible score: fraction of required landmarks visible.
export function visibilityScore(landmarks, requiredIndices) {
  if (!landmarks || !requiredIndices.length) return 0
  let vis = 0
  for (const i of requiredIndices) {
    if (landmarks[i] && landmarks[i].visibility > 0.45) vis++
  }
  return vis / requiredIndices.length
}
