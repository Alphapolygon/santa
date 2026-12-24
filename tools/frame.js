// Standalone visual test entry point, served only by the local capture tool.
import * as T from '../vendor/three.webgpu.min.js'
import { makeView } from '../src/view.js'
import { drawHud } from '../src/hud.js'
import { reveal, automap } from '../src/map.js'
import { play, routes } from './replay.js'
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
const game = play(stage, routes[stage], seconds, (g, t) => {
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
