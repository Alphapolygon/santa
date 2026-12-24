import { options, optionKey, optionPoint } from './options.js'
import { reveal, automap } from './map.js'
import { prepareAudio, startAudio, toggleMute, playEffect, setVolume } from './audio.js'
import * as T from '../vendor/three.webgpu.min.js'
import { Campaign } from './campaign.js'
import { clamp } from './game.js'
import { makeView } from './view.js'
import { drawHud } from './hud.js'

const world = document.getElementById('world')
const hud = document.getElementById('hud')
const g = hud.getContext('2d')
const renderer = new T.WebGPURenderer({ canvas: world })
await renderer.init()
console.info(renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2')
prepareAudio()
setVolume(options.volume)
const campaign = new Campaign(playEffect)
let game = campaign.enter()
let view = makeView(game)
function resize() {
  const ratio = innerWidth / innerHeight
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
  keys.clear()
  shooting = tap = dragging = false
  if (game.mode === 'play') game.mode = 'paused'
  if (document.pointerLockElement) document.exitPointerLock()
}
function start() {
  if (game.mode === 'riding') return
  if (game.mode === 'dead' || game.mode === 'won') {
    keys.clear()
    shooting = tap = dragging = false
    view.dispose()
    game = campaign.after(game)
    view = makeView(game)
    game.say(game.level.name)
    previous = performance.now()
    bank = 0
  }
  startAudio()
  game.mode = 'play'
  if (!document.pointerLockElement) hud.requestPointerLock?.()?.catch(() => {})
}
window.addEventListener('blur', pause)
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement) pause()
})
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault()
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
    if (e.code === 'Enter' || e.code === 'KeyP') start()
    return
  }
  keys.add(e.code)
  if (e.code === 'KeyV' && !game.cool) game.swing()
  if (e.code === 'KeyE') game.use()
  if (e.code === 'Space') tap = true
  if (e.code === 'Digit1') game.equip(0)
  if (e.code === 'Digit2' && game.player.gun) game.equip(1)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
hud.addEventListener('mousedown', (e) => {
  if (game.mode === 'paused') {
    const x = (e.clientX / innerWidth) * hud.width - hud.width / 2
    const y = (e.clientY / innerHeight) * 360
    if (optionPoint(x, y)) {
      setVolume(options.volume)
      return
    }
    if (y < 234 || y > 274 || Math.abs(x) > 115) return
  }
  if (game.mode !== 'play') return start()
  if (e.button === 0) shooting = tap = true
  if (e.button === 2) dragging = true
})
hud.oncontextmenu = (e) => e.preventDefault()
hud.addEventListener(
  'wheel',
  (e) => {
    if (game.mode !== 'play') return
    e.preventDefault()
    if (game.player.gun) game.equip(1 - game.player.weapon)
  },
  { passive: false },
)
window.addEventListener('mouseup', (e) => {
  if (!e.button) shooting = false
  if (e.button === 2) dragging = false
})
window.addEventListener('mousemove', (e) => {
  if (game.mode !== 'play' || (!document.pointerLockElement && !dragging)) return
  const p = game.player
  const factor = options.sensitivity * 0.01
  p.yaw += e.movementX * 0.00235 * factor
  p.pitch = clamp(p.pitch - e.movementY * 0.002 * factor * (options.invert ? -1 : 1), -0.82, 0.82)
})
function input() {
  const k = (key) => Number(keys.has(key))
  return {
    forward: (k('KeyW') || k('ArrowUp')) - (k('KeyS') || k('ArrowDown')),
    right: k('KeyD') - k('KeyA'),
    turn: k('ArrowRight') - k('ArrowLeft'),
    run: k('ShiftLeft') || k('ShiftRight'),
    melee: keys.has('KeyV'),
    fire: shooting || keys.has('Space') || tap,
  }
}

let previous = 0,
  bank = 0
const step = 1 / 120
renderer.setAnimationLoop((ms) => {
  bank += clamp((ms - previous) * 0.001, 0, 0.1)
  previous = ms
  while (bank >= step) {
    game.step(step, input())
    tap = false
    bank -= step
  }
  const time = ms * 0.001
  view.update(time, hud.width / hud.height)
  renderer.render(view.scene, view.camera)
  drawHud(g, game, time)
  document.getElementById('status').hidden = true
  reveal(game)
  if (keys.has('Tab') && game.mode === 'play') automap(g, game, time)
  if ((game.mode === 'dead' || game.mode === 'won') && document.pointerLockElement) document.exitPointerLock()
})
