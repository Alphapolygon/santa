// The only audio sources are the six local Sound recordings. No autoplay.
const tracks = ['cannon', 'blast', 'hit', 'ice', 'gate', 'pickup']
const data = new Map(),
  buffers = new Map(),
  last = new Map()
let context, master
let enabled = true,
  volume = 0.64
export function setVolume(percent) {
  volume = percent * 0.008
  if (master) master.gain.setTargetAtTime(enabled ? volume : 0, context.currentTime, 0.015)
}

export function prepareAudio() {
  for (const name of tracks) {
    const url = new URL('../effects/' + name + '.wav', import.meta.url)
    data.set(
      name,
      fetch(url)
        .then((response) => (response.ok ? response.arrayBuffer() : null))
        .catch(() => null),
    )
  }
}

export function startAudio() {
  if (!window.AudioContext) return
  if (!context) {
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = enabled ? volume : 0
    master.connect(context.destination)
    for (const name of tracks) {
      data
        .get(name)
        .then((b) => b && context.decodeAudioData(b))
        .then((buffer) => {
          if (buffer) buffers.set(name, buffer)
        })
        .catch(() => {})
    }
  }
  if (context.state === 'suspended') context.resume().catch(() => {})
}

export function toggleMute() {
  enabled = !enabled
  if (master) master.gain.setTargetAtTime(enabled ? volume : 0, context.currentTime, 0.01)
  return enabled
}

export function playEffect(p, name, at, level = 1, rate = 1) {
  if (!context || !enabled || !buffers.has(name)) return
  const now = context.currentTime
  // Multiple shotgun pellets often strike on the same simulation tick.
  if (now - (last.get(name) ?? -1) < 0.045) return
  last.set(name, now)
  const sound = context.createBufferSource()
  sound.buffer = buffers.get(name)
  sound.playbackRate.value = rate
  const gain = context.createGain()
  const dx = at.x - p.x,
    dz = at.z - p.z,
    dist = Math.hypot(dx, dz)
  gain.gain.value = level / (1 + dist * 0.09)
  sound.connect(gain)
  if (dist > 0.05 && context.createStereoPanner) {
    const pan = context.createStereoPanner()
    pan.pan.value = (0.78 * (dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw))) / dist
    gain.connect(pan)
    pan.connect(master)
  } else gain.connect(master)
  sound.start()
}
