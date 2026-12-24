import { letters } from './type.js'
import { clamp } from './game.js'

// Use the same coordinates for hit testing and rendering, including after
// changes in viewport size caused by the mobile browser chrome.
function buttons(w, weapon) {
  return [
    ['MAP', 45, 28, 22],
    ['PAUSE', w - 47, 28, 23],
    ['FIRE', w - 81, 231, 34],
    ['USE', w - 151, 261, 24],
    ['CANE', w - 60, 158, 23],
    ...(weapon ? [['SWAP', w - 144, 176, 23]] : []),
  ]
}

export function touchControls(canvas, getGame, actions) {
  const fingers = new Map()
  const touch = {
    enabled: matchMedia('(pointer:coarse)').matches,
    clear: () => fingers.clear(),
    held: (action) => {
      for (const f of fingers.values()) if (f.action === action) return true
      return false
    },
    get stick() {
      for (const f of fingers.values()) if (f.action === 'move') return f
    },
    draw,
  }

  function point(e) {
    return { x: (e.clientX * canvas.width) / innerWidth, y: (e.clientY * canvas.height) / innerHeight }
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return
    e.preventDefault()
    touch.enabled = true
    const game = getGame()
    const { x, y } = point(e)
    if (game.mode !== 'play') return actions.menu(x - canvas.width / 2, y, true)
    canvas.setPointerCapture(e.pointerId)
    const button = buttons(canvas.width, game.player.gun || game.hasSpecial).find(
      ([, cx, cy, r]) => Math.hypot(x - cx, y - cy) < r + 6,
    )
    const action = button?.[0] ?? (x < canvas.width * 0.46 && !touch.stick ? 'move' : 'look')
    if (action === 'PAUSE') return actions.pause()
    if (action === 'SWAP') return game.cycle()
    if (action === 'USE') return game.use()
    if (action === 'FIRE') actions.tap()
    if (action === 'CANE' && !game.cool) game.swing()
    fingers.set(e.pointerId, { action, x, y, right: 0, forward: 0, run: false })
  })
  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId)
    if (!f || getGame().mode !== 'play') return
    const { x, y } = point(e)
    const dx = x - f.x,
      dy = y - f.y
    if (f.action === 'move') {
      const d = Math.hypot(dx, dy)
      const amount = clamp((d - 4) / 28, 0, 1) / Math.max(1, d)
      f.right = dx * amount
      f.forward = -dy * amount
      f.run = d > 43
    } else if (f.action === 'look' || f.action === 'FIRE') {
      actions.look(dx * 4.3, dy * 3.1)
      f.x = x
      f.y = y
    }
  })
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(name, (e) => fingers.delete(e.pointerId))

  function draw(g) {
    const game = getGame()
    if (!touch.enabled || game.mode !== 'play') return
    const circle = (x, y, r, active) => {
      g.beginPath()
      g.arc(Math.round(x), Math.round(y), r, 0, Math.PI * 2)
      g.fillStyle = active ? '#ba2d29a8' : '#140e1b85'
      g.fill()
      g.strokeStyle = active ? '#ffe9a1' : '#ffe6b199'
      g.lineWidth = 1.5
      g.stroke()
    }
    g.save()
    for (const [name, x, y, r] of buttons(canvas.width, game.player.gun || game.hasSpecial)) {
      circle(x, y, r, touch.held(name))
      letters(g, name, x, y - 3, name === 'FIRE' ? '#ffcd72' : '#fff6d8', 1, 1)
    }
    const f = touch.stick
    const x = f?.x ?? 91,
      y = f?.y ?? 227
    circle(x, y, 44, f?.run)
    if (f) circle(x + 32 * f.right, y - 32 * f.forward, 16, true)
    else letters(g, 'MOVE', x, y - 3, '#fff6d8', 1, 1)
    g.restore()
  }
  return touch
}
