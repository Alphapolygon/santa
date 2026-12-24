import { options, optionKey, optionPoint } from './options.js'
import { reveal, automap } from './map.js'
import { prepareAudio, startAudio, toggleMute, playEffect, setVolume } from './audio.js'
import * as T from '../vendor/three.webgpu.min.js'
import { Campaign, nextFloor } from './campaign.js'
import { savedFloor, storeFloor } from './checkpoint.js'
import { clamp } from './game.js'
import { makeView } from './view.js'
import { demoRun } from './demo.js'
import { drawHud, demoBanner } from './hud.js'
import { touchControls } from './touch.js'

const world = document.getElementById('world')
const hud = document.getElementById('hud')
const g = hud.getContext('2d')
const renderer = new T.WebGPURenderer({ canvas: world })
await renderer.init()
console.info(renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2')
prepareAudio()
setVolume(options.volume)
const campaign = new Campaign(playEffect, savedFloor())
let game = campaign.enter()
let view = makeView(game)
let demo = null,
  menuTime = 0,
  track = 0
function nextDemo() {
  view.dispose()
  demo = demoRun(track++)
  hud.dataset.demo = demo.game.level.name
  view = makeView(demo.game)
}
const touch = touchControls(hud, () => game, {
  look,
  menu,
  pause,
  tap: () => {
    tap = true
  },
})
function resize() {
  const ratio = innerWidth / Math.max(1, innerHeight)
  if (touch.enabled && ratio < 1 && game.mode === 'play') pause()
  hud.width = Math.round(360 * ratio)
  hud.height = 360
  g.imageSmoothingEnabled = false
  renderer.setSize(hud.width, 360, false)
}
window.addEventListener('resize', resize)
resize()

const keys = new Set()
let shooting = false,
  tap = false,
  dragging = false
function pause() {
  touch.clear()
  keys.clear()
  shooting = tap = dragging = false
  if (game.mode === 'play') game.mode = 'paused'
  if (document.pointerLockElement) document.exitPointerLock()
}
function start(finger = false, fresh = false) {
  if (game.mode === 'riding') return
  touch.clear()
  touch.enabled = finger
  if (demo || fresh || game.mode === 'dead' || game.mode === 'won') {
    keys.clear()
    shooting = tap = dragging = false
    view.dispose()
    if (fresh) campaign.reset()
    game = fresh || demo ? campaign.enter() : campaign.after(game)
    demo = null
    delete hud.dataset.demo
    view = makeView(game)
    game.say(game.level.name)
    previous = performance.now()
    bank = 0
  }
  game.difficulty = options.difficulty
  startAudio()
  game.mode = 'play'
  if (!finger && !document.pointerLockElement) hud.requestPointerLock?.()?.catch(() => {})
}
window.addEventListener('blur', pause)
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement) pause()
})
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (
    ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'Tab'].includes(
      e.code,
    )
  )
    e.preventDefault()
  if (game.mode === 'paused' && e.code === 'Tab') return keys.add(e.code)
  if (game.mode === 'paused' && optionKey(e.code)) {
    setVolume(options.volume)
    return
  }
  if (e.repeat) return
  if (e.code === 'KeyF') {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else document.documentElement.requestFullscreen?.()?.catch(() => {})
    return
  }
  if (e.code === 'KeyM') return game.say(toggleMute() ? 'Sound on' : 'Muted')
  if (e.code === 'Escape' || (e.code === 'KeyP' && game.mode === 'play')) return pause()
  if (game.mode !== 'play') {
    if (game.mode === 'ready' && game.stage && e.code === 'KeyN') return start(false, true)
    if (e.code === 'Enter' || e.code === 'KeyP') start()
    return
  }
  keys.add(e.code)
  if (e.code === 'KeyV' && !game.cool) game.swing()
  if (e.code === 'Home') game.player.pitch = 0
  if (e.code === 'KeyE') game.use()
  if (e.code === 'Space') tap = true
  if (/^Digit[1-6]$/.test(e.code)) game.equip(Number(e.code.slice(-1)) - 1)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
function menu(x, y, finger = false) {
  if (
    game.mode === 'ready' &&
    game.stage &&
    Math.abs(x) <= 80 &&
    (demo ? y > 36 && y < 59 : y > 195 && y < 231)
  )
    return start(finger, true)
  if (game.mode === 'paused') {
    if (optionPoint(x, y)) {
      setVolume(options.volume)
      return
    }
    if (y < 234 || y > 274 || Math.abs(x) > 115) return
  }
  start(finger)
}
hud.addEventListener('mousedown', (e) => {
  if (game.mode !== 'play')
    return menu((e.clientX / innerWidth - 0.5) * hud.width, (e.clientY / innerHeight) * 360)
  if (e.button === 0) shooting = tap = true
  if (e.button === 2) dragging = true
})
hud.oncontextmenu = (e) => e.preventDefault()
hud.addEventListener(
  'wheel',
  (e) => {
    if (game.mode !== 'play') return
    e.preventDefault()
    if (e.deltaY) game.cycle(Math.sign(e.deltaY))
  },
  { passive: false },
)
window.addEventListener('mouseup', (e) => {
  if (!e.button) shooting = false
  if (e.button === 2) dragging = false
})
window.addEventListener('mousemove', (e) => {
  if (game.mode !== 'play' || (!document.pointerLockElement && !dragging)) return
  look(e.movementX, e.movementY)
})
function look(dx, dy) {
  const p = game.player
  const factor = options.sensitivity * 0.01
  p.yaw += dx * 0.00235 * factor
  p.pitch = clamp(p.pitch - dy * 0.002 * factor * (options.invert ? -1 : 1), -0.82, 0.82)
}
function input() {
  const k = (key) => Number(keys.has(key))
  const stick = touch.stick
  return {
    forward: stick?.forward ?? (k('KeyW') || k('ArrowUp')) - (k('KeyS') || k('ArrowDown')),
    right: stick?.right ?? k('KeyD') - k('KeyA'),
    turn: k('ArrowRight') - k('ArrowLeft'),
    tilt: k('PageUp') - k('PageDown'),
    run: k('ShiftLeft') || k('ShiftRight') || stick?.run,
    melee: keys.has('KeyV') || touch.held('CANE'),
    fire: shooting || keys.has('Space') || tap || touch.held('FIRE'),
  }
}

let previous = 0,
  bank = 0
const step = 1 / 120
renderer.setAnimationLoop((ms) => {
  bank += clamp((ms - previous) * 0.001, 0, 0.1)
  previous = ms
  while (bank >= step) {
    if (game.mode === 'ready') {
      menuTime += step
      if (!demo && menuTime >= 4) nextDemo()
      else if (demo && demo.step(step)) nextDemo()
    } else game.step(step, input())
    tap = false
    bank -= step
  }
  if (game.mode === 'won' && game.saved === undefined) game.saved = storeFloor(nextFloor(game))
  const time = ms * 0.001
  view.update(time, hud.width / hud.height)
  renderer.render(view.scene, view.camera)
  drawHud(g, demo?.game ?? game, time, touch.enabled)
  if (demo) demoBanner(g, demo.game, game, touch.enabled)
  else touch.draw(g)
  document.getElementById('status').hidden = true
  reveal(game)
  if ((keys.has('Tab') || touch.held('MAP')) && ['play', 'paused'].includes(game.mode)) automap(g, game, time)
  if ((game.mode === 'dead' || game.mode === 'won') && document.pointerLockElement) document.exitPointerLock()
})
