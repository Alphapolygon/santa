import { options, optionsPanel } from './options.js'
import { weapons, owns } from './arsenal.js'
import { drawGun } from './guns.js'
import { santa } from './santa.js'
import { paint, random } from './art.js'
import { chimeRadius } from './attacks.js'
import { letters, logo } from './type.js'

const ivory = '#ffebbb',
  ink = '#100b1b',
  gold = '#ffc448'
const ramp = {
  gold: ['#fff8bc', '#fff2a1', '#ffdf63', '#ffce46', '#ffb037', '#ff9430', '#eb732a'],
  red: ['#ffaf84', '#ff906a', '#ff6a43', '#ff513c', '#f53b35', '#e42438', '#c81c32'],
  blue: ['#dafafa', '#a9fbff', '#79efff', '#43d9ff', '#37bdfa', '#2aa8ed', '#2681d1'],
  ivory: ['#fffce2', '#fffad8', '#ffedc4', '#ffdfa0', '#f1c98b', '#eabb80', '#d5a176'],
}
let backing
function consoleArt(w) {
  const { c, rect: R, line: L, poly: P, oval: O } = paint(w, 66)
  const x = Math.floor(w / 2),
    rng = random(123)
  const band = (y, h, col) => R(col, 0, y, w, h)
  band(16, 50, ink)
  band(17, 46, '#3b3041')
  band(17, 1, '#b07958')
  band(19, 1, '#73606b')
  band(61, 1, '#5f4750')
  for (let i = 0; i < 4500; i++)
    R(rng() < 0.57 ? '#190f292f' : '#a18c8018', rng() * w, 20 + rng() * 41, rng() * 5, 1)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const n = x + s * (236 + i * 13)
      R('#1c1628', n - 4, 26, 10, 29)
      R('#6a5361', n - 4, 55, 10, 2)
      for (let j = 0; j < 7; j++) R('#080914', n - 3, 27 + j * 4, 8, 2)
    }
  }
  function frame(cx, y, width, height, portrait = false) {
    const l = cx - width / 2,
      r = cx + width / 2
    R('#120c19', l - 2, y - 2, width + 4, height + 4)
    R('#7b483b', l, y, width, height)
    R('#d4874d', l, y, width, 2)
    R('#ffdb84', l + 2, y, width - 4, 1)
    R('#a96640', l, y, 2, height)
    R('#361d2c', l + 2, y + 2, width - 4, height - 4)
    R('#100d1b', l + 3, y + 3, width - 6, height - 6)
    R('#201825', l + 4, y + 5, width - 8, height - 9)
    R('#170f1d', l + 4, y + 6, width - 8, Math.floor(height / 2))
    if (portrait) {
      R('#594054', l + 3, y + 3, width - 6, height - 6)
      for (let i = 0; i < 20; i++) L('#4e374d', l + 4, y + 5 + i * 2, r - 5, y + 5 + i * 2)
    }
    for (const a of [l + 1, r - 4])
      for (const b of [y + 1, y + height - 4]) {
        R('#281726', a, b, 3, 3)
        R('#efa85d', a, b, 2, 2)
        R('#fff3bc', a, b)
      }
  }
  for (const [offset, label, accent] of [
    [-170, 'AMMO', gold],
    [-80, 'HEALTH', '#ff6041'],
    [80, 'ARMOR', '#35d8ff'],
    [170, 'KILLS', ivory],
  ]) {
    const cx = x + offset
    frame(cx, 21, 86, 40)
    letters(c.getContext('2d'), label, cx, 27, '#ebc092', 1, 0, 2)
    for (const s of [-1, 1]) R(accent, cx + s * 29 - 2, 30, 5)
  }
  frame(x, 4, 64, 60, true)
  for (const s of [-1, 1]) {
    for (const k of [222, 295]) {
      const cx = x + s * k
      for (const y of [26, 54]) {
        O(ink, cx, y, 3)
        O('#766572', cx, y - 1, 2)
        L('#31243a', cx - 1, y, cx + 1, y - 2)
      }
    }
  }
  return c
}

function panel(g, x, y, w, h, red = false) {
  const left = Math.round(x - w / 2)
  function bar(c, i, j, width, height) {
    g.fillStyle = c
    g.fillRect(i, j, width, height)
  }
  bar('#140914ed', left - 3, y - 2, w + 6, h + 5)
  bar('#a35b36', left, y, w, h)
  bar('#ffe791', left + 2, y, w - 4, 1)
  bar(red ? '#a3192b' : '#1a1125', left + 2, y + 2, w - 4, h - 4)
  bar(red ? '#ce2e30' : '#221832', left + 3, y + 3, w - 6, Math.floor(h * 0.38))
  bar(red ? '#ff6439' : '#453044', left + 3, y + 2, w - 6, 1)
}

export function drawHud(g, game, t, touch = false) {
  const w = g.canvas.width,
    h = g.canvas.height,
    x = Math.floor(w / 2),
    p = game.player
  const mode = game.mode
  g.clearRect(0, 0, w, h)
  const rect = (color, x, y, w, h) => {
    g.fillStyle = color
    g.fillRect(Math.floor(x), Math.floor(y), w, h)
  }
  const center = (s, y, c = ivory, n = 1, weight = 0, space = 1) => letters(g, s, x, y, c, n, weight, space)
  if (mode === 'play') {
    const gap = Math.round(game.kick * 3)
    const col = game.hit > 0 ? '#ff6238' : '#faffe7'
    for (const s of [-1, 1]) {
      rect(ink, x + s * (4 + gap) - 2, 179, 5, 3)
      rect(ink, x - 1, 180 + s * (4 + gap) - 2, 3, 5)
      rect(col, x + s * (4 + gap) - 1, 180, 3, 1)
      rect(col, x, 180 + s * (4 + gap) - 1, 1, 3)
    }
    rect(col, x, 180, 1, 1)
    if (game.hit > 0)
      for (let k of [-1, 1])
        for (let j of [-1, 1]) {
          for (let i = 5; i < 10; i++) rect('#ff4339', x + k * i, 180 + j * i, 2, 2)
        }
  }
  if (mode !== 'ready') drawGun(g, game, t, 311)
  if (game.hurt > 0) rect('rgba(222,0,15,' + game.hurt * (options.dim ? 0.2 : 1) + ')', 0, 0, w, h)
  const shrink = Math.min(1, w / 442)
  const native = shrink < 1 ? 442 : w,
    mid = Math.floor(native / 2)
  if (backing?.width !== native) backing = consoleArt(native)
  g.save()
  g.translate(0, h)
  g.scale(shrink, shrink)
  g.translate(0, -66)
  g.drawImage(backing, 0, 0)
  g.drawImage(santa(p.hp, Math.round(Math.sin(t * 2)), game.hurt > 0.14), mid - 28, 6)
  const counter = (offset, num, tint) => {
    let compact = String(num).length > 4
    letters(g, num, mid + offset, 38, ramp[tint], 2, compact ? 1 : 2, compact ? 1 : 3)
  }
  counter(-170, p[weapons[p.weapon].slot], 'gold')
  counter(-80, p.hp + '%', 'red')
  counter(80, p.armor + '%', 'blue')
  counter(170, game.kills + '/' + game.units.length, 'ivory')
  g.restore()
  if (mode === 'play') {
    if (game.hasSpecial && !touch) {
      const offset = 12
      rect('#100b1bd6', offset - 4, 274, 107, 31)
      letters(g, weapons[p.weapon].name, offset + 49, 278, ivory, 1, 0, 1)
      for (let i = 0; i < 6; i++) {
        rect(i === p.weapon ? '#8f292b' : '#302332', offset + i * 17, 289, 14, 12)
        letters(g, i + 1, offset + 7 + i * 17, 291, owns(p, i) ? gold : '#705363')
      }
    }
    if (game.hurt > 0 && game.hurtFrom !== undefined) {
      const angle = game.hurtFrom - p.yaw
      g.save()
      g.globalAlpha = Math.min(1, game.hurt * 6)
      g.translate(x, 180)
      g.rotate(angle)
      for (let j = 0; j < 9; j++) {
        rect(ink, -j - 2, -65 + j, 5 + j * 2, 2)
        rect(j < 3 ? '#ffc069' : '#fa3833', -j, -65 + j, 1 + j * 2, 1)
      }
      g.restore()
    }
    const nearby = game.doors.find((d) => d.type === 'G' && !d.active && Math.hypot(d.x - p.x, d.z - p.z) < 3.2)
    let prompt = nearby ? (game.missingKey ? game.missingKey + ' NEEDED' : '[E] UNLOCK GATE') : ''
    if (Math.hypot(p.x - game.lift.x, p.z - game.lift.z) < 1.55) prompt = '[E] USE LIFT'
    const lift = game.platformAction()
    if (lift) prompt = (['MOVING', 'STEP ON LIFT'].includes(lift.action) ? '' : '[E] ') + lift.action
    if (touch) prompt = prompt.replace('[E] ', '')
    if (prompt) {
      panel(g, x, 210, prompt.length * 6 + 20, 19)
      center(prompt, 216)
    }
    if (p.key && !game.doors.some((d) => d.type === 'G' && d.active))
      letters(g, 'STAR KEY', w - (touch ? 112 : 44), 18, gold)
    if (p.moon && !game.doors.some((d) => d.type === 'G' && d.active))
      letters(g, 'MOON KEY', w - (touch ? 112 : 44), 30, '#a5eaff')
    const boss = game.boss
    if (boss?.alert && !boss.dead) {
      const size = Math.min(w - 32, 226)
      rect(ink, x - size / 2 - 3, 24, size + 6, 10)
      rect('#d19453', x - size / 2 - 2, 25, size + 4, 8)
      rect('#3f1425', x - size / 2, 26, size, 6)
      const health = Math.ceil((size * boss.hp) / boss.maxHp)
      rect('#ce1e30', x - size / 2, 26, health, 6)
      rect('#ff6342', x - size / 2, 26, health, 2)
      center('KRAMPUS', 12, ivory, 1, 1, 2)
    }
    const marked = game.units.find(
      (e) =>
        !e.dead &&
        e.attack === 'chime' &&
        e.wind > 0 &&
        Math.hypot(p.x - e.target.x, p.z - e.target.z) <= chimeRadius,
    )
    if (marked) {
      const size = Math.ceil((82 * marked.wind) / marked.windup)
      rect(ink, x - 91, 67, 182, 19)
      center('BELL STRIKE   /   MOVE', 71, '#87ffe6', 1, 1, 2)
      rect('#28535a', x - 82, 81, 164, 2)
      rect('#fce183', x - size, 81, size * 2, 2)
    }
    if (game.notice > 0) center(game.message, game.demo ? 62 : 51, ivory, 1, 1)
    return
  }
  if (mode === 'riding') {
    center('DESCENDING', 86)
    return
  }
  if (mode === 'ready') {
    const width = Math.min(w - 8, logo.width)
    g.drawImage(logo, x - Math.floor(width / 2), 13, width, Math.round((logo.height * width) / logo.width))
    if (game.stage) {
      panel(g, x, 202, 148, 23)
      center(touch ? 'NEW GAME' : 'NEW GAME  [N]', 210, gold, 1, 1, 2)
    }
    center(String(game.stage + 1).padStart(2, '0') + '   /   ' + game.level.name, 110, ivory, 1, 1, 2)
  } else {
    rect('#0f091a7d', 0, 0, w, 310)
    const final = mode === 'won' && !game.hasNext
    center(
      { paused: 'PAUSED', dead: 'SANTA DOWN', won: final ? 'CHRISTMAS SAVED' : 'LEVEL CLEAR' }[mode],
      mode === 'paused' ? 23 : 75,
      ramp.gold,
      3,
      2,
      5,
    )
    center(
      game.kills + ' KILLS    ' + game.secrets + ' SECRETS    ' + Math.floor(game.time) + ' SEC',
      mode === 'paused' ? 55 : 114,
    )
    if (mode === 'won') {
      if (final) {
        const total = game.total ?? { kills: 0, secrets: 0, time: 0 }
        center('CAMPAIGN TOTAL', 153, ramp.gold, 1, 1, 2)
        center(
          total.kills +
            game.kills +
            ' KILLS    ' +
            (total.secrets + game.secrets) +
            ' SECRETS    ' +
            Math.floor(game.time + total.time) +
            ' SEC',
          174,
        )
        center('THE SLEIGH RIDES AT MIDNIGHT', 202, ivory, 1, 0, 2)
      } else {
        center('NEXT FLOOR', 155, ramp.gold, 1, 1, 2)
        center(game.nextName, 175, ramp.ivory, 2, 1, 2)
        if (game.saved) center('CHECKPOINT SAVED', 204, gold, 1, 0, 2)
      }
    }
    if (mode === 'paused') optionsPanel(g, touch)
  }
  const action = {
    ready: game.stage ? 'CONTINUE' : touch ? 'TAP TO PLAY' : 'CLICK TO PLAY',
    paused: 'RESUME',
    dead: 'TRY AGAIN',
    won: game.hasNext ? 'NEXT LEVEL' : 'PLAY AGAIN',
  }[mode]
  const offset = Math.round(Math.sin(t * 5) * 2)
  panel(g, x, 238, 222, 31, true)
  center(action, 246, ramp.ivory, 2, 1, 2)
  letters(g, '>', x - 98 + offset, 249, gold, 1, 1)
  letters(g, '<', x + 98 - offset, 249, gold, 1, 1)
  rect('#100b1bd6', x - 169, 277, 338, 16)
  center(
    mode === 'paused'
      ? touch
        ? 'TAP ARROWS TO ADJUST OPTIONS'
        : 'TAB MAP   V CANE   M MUTE   1-6 GUNS   F FULLSCREEN'
      : touch
        ? 'LEFT MOVE    RIGHT AIM    DRAG FIRE TO AIM'
        : 'WASD MOVE   MOUSE AIM   LMB FIRE   SHIFT RUN   E USE',
    281,
    ivory,
  )
}

// The demo keeps the action and ammunition visible. Menu actions still
// belong to the untouched campaign, including the saved floor name.
export function demoBanner(g, game, menu, touch) {
  const w = g.canvas.width
  const x = w / 2
  const compact = w < 540
  if (!compact) g.drawImage(logo, 9, 7, 125, 34)
  const label = compact ? 'DEMO' : 'DEMO  /  ' + game.level.name
  const len = label.length * 7 + 18
  panel(g, w - len / 2 - 9, 11, len, 21)
  letters(g, label, w - len / 2 - 9, 18, gold, 1, 1)
  const text = menu.stage
    ? compact
      ? 'CONTINUE'
      : 'CONTINUE   /   ' + menu.level.name
    : touch
      ? 'TAP TO PLAY'
      : compact
        ? 'ENTER TO PLAY'
        : 'CLICK OR ENTER TO PLAY'
  panel(g, x, 11, text.length * 7 + 24, 22, true)
  letters(g, text, x, 18, ivory, 1, 1)
  if (menu.stage) {
    panel(g, x, 38, 124, 18)
    letters(g, touch ? 'NEW GAME' : 'NEW GAME  [N]', x, 44, gold, 1, 1)
  }
}
