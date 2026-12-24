// Standalone visual test entry point, served only by the local capture tool.
import * as T from '../vendor/three.webgpu.min.js'
import { makeView } from '../src/view.js'
import { drawHud } from '../src/hud.js'
import { reveal, automap } from '../src/map.js'
import { enemies } from '../src/levels.js'
import { Game } from '../src/game.js'
import { play, routes, shortcuts } from './replay.js'
import { random } from '../src/art.js'
const params = new URLSearchParams(location.search)
const stage = Number(params.get('stage') || 0)
const seconds = Number(params.get('t'))
const frames = new T.WebGPURenderer({ canvas: document.getElementById('world') })
await frames.init()
console.info(frames.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2')
const canvas = document.getElementById('hud')
const g = canvas.getContext('2d')
canvas.width = 640
canvas.height = 360
g.imageSmoothingEnabled = false
frames.setSize(640, 360, false)
Math.random = random(644)
function blast() {
  const game = new Game()
  game.mode = 'play'
  game.player.yaw = -Math.PI * 0.25
  for (let i = 0; i < seconds * 120; i++) game.step(1 / 120, { turn: 0, forward: 0, right: 0, fire: i === 0 })
  if (!game.parcels.some((b) => b.dead)) throw Error('Blast missed')
  return game
}
// Art and telegraph review. Use a single existing room and fixed positions,
// leaving campaign maps and the normal combat loop untouched.
function lineUp() {
  const game = new Game()
  game.mode = 'play'
  game.units = game.units.slice(0, 4)
  for (const [i, type] of [...'grWB'].entries()) {
    const e = game.units[i]
    Object.assign(e, enemies[type], {
      type,
      x: game.player.x + (i - 1.5) * 2.65,
      z: game.player.z - 6.1,
      cooldown: 0.5 + i * 0.1,
    })
  }
  for (let i = 0; i < seconds * 120; i++) game.step(1 / 120, { turn: 0, forward: 0, right: 0 })
  return game
}
const game = params.has('lineup')
  ? lineUp()
  : params.has('blast')
    ? blast()
    : play(stage, params.has('stairs') ? shortcuts[stage] : routes[stage], seconds, (g, t) => {
        if (t % 12 === 0) reveal(g)
      })
const view = makeView(game)
console.log(game.mode, game.kills, game.player.hp, game.waypoint)
view.update(seconds, 640 / 360)
frames.render(view.scene, view.camera)
drawHud(g, game, seconds)
if (params.has('map')) automap(g, game, seconds)
document.documentElement.dataset.frame = 'complete'

document.getElementById('status').hidden = true
