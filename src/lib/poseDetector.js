import { FilesetResolver, PoseLandmarker, DrawingUtils } from '@mediapipe/tasks-vision'

let poseLandmarker = null
let running = false
let videoRef = null
let canvasRef = null
let raf = null
let listeners = []

export const POSE_READY_EVENT = 'pose-ready'
export const POSE_ERROR_EVENT = 'pose-error'
export const POSE_STATUS_EVENT = 'pose-status'

export const poseEventBus = {
  on(cb) { listeners.push(cb); return () => { listeners = listeners.filter((l) => l !== cb) } },
  emit(type, data) { listeners.forEach((l) => l({ type, data })) }
}

// Detect gesture classification (e.g. "Right shoulder", "Left shoulder" being up)
function classifyPose(result) {
  if (!result || !result.landmarks || !result.landmarks[0]) return null
  const lms = result.landmarks[0]
  const torsoLen = Math.hypot(lms[23].x - lms[11].x, lms[23].y - lms[11].y)
  const headHeight = Math.hypot(lms[0].x - lms[23].x, lms[0].y - lms[23].y)
  return { pose: 'yoga', torsoLen, headHeight }
}

async function loop() {
  if (!running) return
  const now = performance.now()
  if (videoRef && videoRef.readyState >= 2 && poseLandmarker) {
    const result = poseLandmarker.detectForVideo(videoRef, now)
    if (result && result.landmarks && result.landmarks.length) {
      const landmarks = result.landmarks[0]
      const world = result.worldLandmarks && result.worldLandmarks[0]
      if (canvasRef) {
        drawLandmarks(landmarks)
      }
      const gesture = classifyPose(result)
      poseEventBus.emit(POSE_READY_EVENT, { landmarks, worldLandmarks: world, gesture })
    } else {
      poseEventBus.emit(POSE_READY_EVENT, { landmarks: null })
    }
  }
  raf = requestAnimationFrame(loop)
}

function drawLandmarks(landmarks) {
  const ctx = canvasRef.getContext('2d')
  ctx.clearRect(0, 0, canvasRef.width, canvasRef.height)
  const drawingUtils = new DrawingUtils(ctx)
  const connections = PoseLandmarker.POSE_CONNECTIONS
  drawingUtils.drawConnections(landmarks, connections, {
    color: 'rgba(124, 58, 237, 0.85)',
    lineWidth: 3
  })
  drawingUtils.drawLandmarks(landmarks, {
    color: '#a78bfa',
    lineWidth: 2,
    radius: 4
  })
}

export async function initPoseDetector() {
  if (poseLandmarker) return poseLandmarker
  poseEventBus.emit(POSE_STATUS_EVENT, { status: 'loading' })
  const filesetResolver = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
  )
  const modelAssetPath = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'
  const delegates = ['GPU', 'CPU']
  for (const delegate of delegates) {
    try {
      poseLandmarker = await PoseLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath,
          delegate
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      })
      poseEventBus.emit(POSE_STATUS_EVENT, { status: 'ready', delegate })
      return poseLandmarker
    } catch (err) {
      console.warn(`Pose detector failed with ${delegate} delegate, trying next...`, err)
      poseLandmarker = null
    }
  }
  poseEventBus.emit(POSE_ERROR_EVENT, { error: new Error('pose-model-failed') })
  throw new Error('pose-model-failed')
}

export async function startPoseTracking(video, canvas) {
  if (running) stopPoseTracking()
  videoRef = video
  canvasRef = canvas
  if (!poseLandmarker) {
    try {
      await initPoseDetector()
    } catch {
      return false
    }
  }
  running = true
  loop()
  return true
}

export function stopPoseTracking() {
  running = false
  if (raf) cancelAnimationFrame(raf)
  if (canvasRef) {
    const ctx = canvasRef.getContext('2d')
    ctx && ctx.clearRect(0, 0, canvasRef.width, canvasRef.height)
  }
  videoRef = null
  canvasRef = null
}

export function isPoseRunning() {
  return running
}

export async function getCameraStream(facingMode = 'user') {
  const constraints = {
    audio: false,
    video: {
      facingMode,
      width: { ideal: 960 },
      height: { ideal: 720 }
    }
  }
  return navigator.mediaDevices.getUserMedia(constraints)
}
