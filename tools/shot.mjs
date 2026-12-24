import { chromium } from 'playwright-core'
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
const replay = process.argv[3] === 'run'
const server = http.createServer(async (req, res) => {
  try {
    let name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
    if (!path.resolve(name).startsWith(process.cwd() + path.sep)) throw Error()
    if (!/^(?:index\.html|(?:src|tools|vendor)\/[a-z\d.-]+\.js|effects\/[a-z]+\.wav)$/.test(name)) throw Error()
    let content = await fs.readFile(name)
    if (
      name === 'src/main.js' &&
      [
        'demo',
        'demoresume',
        'demosave',
        'verify',
        'drag',
        'advance',
        'save',
        'restart',
        'worker',
        'touch',
      ].includes(process.argv[3])
    )
      content = content.toString() + '\nglobalThis.state=()=>game'
    if (name === 'index.html' && process.argv[3] === 'sprites')
      content = content.toString().replace('./src/main.js', './tools/sprites.js')
    if (name === 'index.html' && replay)
      content = content.toString().replace('./src/main.js', './tools/frame.js')
    if (name === 'src/main.js' && (process.argv[3] === 'gl' || process.argv[5] === 'gl'))
      content = content.toString().replace('{ canvas: world }', '{canvas:world,forceWebGL:true}')
    res.setHeader(
      'content-type',
      name.endsWith('.js')
        ? 'text/javascript'
        : name.endsWith('.wav')
          ? 'audio/wav'
          : name.endsWith('.css')
            ? 'text/css'
            : 'text/html',
    )
    res.end(content)
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(0, '127.0.0.1')
await fs.mkdir('shots', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const mobile = process.argv[3] === 'touch'
  const page = await browser.newPage(
    mobile
      ? { hasTouch: true, isMobile: true, viewport: { width: 800, height: 360 } }
      : { viewport: { width: 1152, height: process.argv[3] === 'sprites' ? 960 : 648 } },
  )
  page.on('console', (m) => console.log(m.text().slice(0, 500)))
  page.once('pageerror', (e) => {
    console.error(e)
    process.exitCode = 1
  })
  const live = process.argv[3] === 'live'
  if (process.argv[3] === 'drag')
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = undefined
    })
  if (live) {
    page.on('response', (r) => {
      if (r.status() >= 400) {
        console.error(r.status(), r.url())
        process.exitCode = 1
      }
    })
  }
  await page.goto(
    live
      ? 'https://alphapolygon.github.io/santa/'
      : 'http://127.0.0.1:' +
          server.address().port +
          '/?t=' +
          process.argv[4] +
          '&stage=' +
          (process.argv[5] || 0) +
          (process.argv[6] === 'lineup'
            ? '&lineup'
            : process.argv[6] === 'stairs'
              ? '&stairs'
              : process.argv[6] === 'blast'
                ? '&blast'
                : process.argv[6]
                  ? '&map'
                  : ''),
  )
  await page.waitForSelector('#status[hidden]', { state: 'attached', timeout: 12000 })
  await page.waitForTimeout(700)
  if (process.argv[3] === 'demosave') {
    await page.evaluate(() => {
      Object.assign(state().player, { gun: true, hp: 79, weapon: 5, star: 6, mint: 51, ice: 16, coil: 9 })
      state().kills = 7
      state().mode = 'won'
    })
    await page.waitForFunction(() => state().saved === true)
    await page.reload()
    await page.waitForFunction(() => document.querySelector('#hud').dataset.demo === 'Frostgate', null, {
      timeout: 35000,
    })
    await page.waitForTimeout(1200)
    await page.mouse.click(576, 40)
    await page.waitForFunction(() => state().stage === 1 && state().mode === 'play')
    if (
      !(await page.evaluate(
        () =>
          state().total.kills === 7 &&
          state().player.hp === 79 &&
          state().player.weapon === 5 &&
          state().player.star === 6,
      ))
    )
      throw Error('Checkpoint changed during demo')
    for (let i = 1; i <= 6; i++) {
      await page.keyboard.press(String(i))
      await page.waitForFunction((n) => state().player.weapon === n, i - 1, { timeout: 3500 })
    }
    await page.mouse.wheel(0, 100)
    await page.waitForFunction(() => state().player.weapon === 0)
    await page.mouse.wheel(0, -100)
    await page.waitForFunction(() => state().player.weapon === 5)
    console.log('Continued saved game after demo. Slots 1-6 and both wheel directions passed.')
    await page.waitForTimeout(450)
  }
  if (process.argv[3] === 'demo' || process.argv[3] === 'demoresume') {
    await page.waitForFunction(() => document.querySelector('#hud').dataset.demo === 'Frostgate', null, {
      timeout: 35000,
    })
    await page.waitForTimeout(4300)
    if (
      !(await page.evaluate(() => state().mode === 'ready' && state().time === 0 && state().player.ammo === 90))
    )
      throw Error('Demo modified campaign')
    if (process.argv[3] === 'demoresume') {
      await page.keyboard.press('Enter')
      await page.waitForFunction(() => state().mode === 'play' && !document.querySelector('#hud').dataset.demo)
      await page.waitForTimeout(230)
      if (!(await page.evaluate(() => state().player.ammo === 90 && state().kills === 0 && state().time < 2)))
        throw Error('Demo combat carried over')
    }
    console.log('Demo isolation passed')
  }
  if (mobile) {
    await page.touchscreen.tap(400, 248)
    await page.waitForFunction(() => state().mode === 'play')
    const events = await page.context().newCDPSession(page)
    const touch = (type, ...points) =>
      events.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) })
    await touch('touchStart', [90, 230])
    await touch('touchMove', [90, 176])
    await touch('touchStart', [90, 176], [720, 230])
    await touch('touchMove', [90, 176], [690, 232])
    await page.waitForFunction(
      () => state().player.z < 46 && state().player.yaw < -0.2 && state().player.ammo < 89,
      null,
      { timeout: 5000 },
    )
    await touch('touchEnd')
    await page.touchscreen.tap(753, 28)
    await page.waitForFunction(() => state().mode === 'paused', null, { timeout: 3000 })
    await page.touchscreen.tap(400, 248)
    await page.waitForFunction(() => state().mode === 'play', null, { timeout: 3000 })
    await page.waitForTimeout(180)
    if (await page.evaluate(() => document.pointerLockElement !== null)) throw Error('Pointer grabbed on touch')
    console.log('Touch sprint, fire, drag aim, pause and resume passed.')
  }
  if (process.argv[3] === 'walk') {
    await page.mouse.click(576, 324)
    await page.keyboard.down('w')
    await page.waitForTimeout(Number(process.argv[4]) || 1700)
    await page.keyboard.up('w')
  }
  if (live || process.argv[3] === 'play') {
    await page.mouse.click(576, 324)
    await page.keyboard.down('w')
    await page.waitForTimeout(770)
    await page.keyboard.up('w')
    await page.mouse.down()
    await page.waitForTimeout(365)
  }
  if (process.argv[3] === 'pause') {
    await page.keyboard.press('Enter')
    await page.waitForTimeout(330)
    await page.keyboard.press('p')
    await page.waitForTimeout(150)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowLeft')
    await page.waitForTimeout(260)
  }
  if (['verify', 'drag'].includes(process.argv[3])) {
    await page.mouse.click(576, 324)
    await page.keyboard.down('w')
    await page.keyboard.down('Shift')
    await page.waitForFunction(() => state().player.z < 45)
    await page.keyboard.up('Shift')
    await page.keyboard.up('w')
    await page.mouse.down()
    await page.waitForFunction(() => state().player.ammo <= 88)
    await page.mouse.up()
    await page.keyboard.press('p')
    await page.waitForFunction(() => state().mode === 'paused')
    const frozen = await page.evaluate(() => state().time)
    await page.keyboard.down('Tab')
    await page.waitForTimeout(200)
    if ((await page.evaluate(() => state().time)) !== frozen) throw Error('Paused map advanced the clock')
    await page.keyboard.up('Tab')
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => state().mode === 'play')
    const captured = await page.evaluate(() => !!document.pointerLockElement)
    if (!captured) await page.mouse.down({ button: 'right' })
    await page.mouse.move(656, 314, { steps: 4 })
    if (!captured) await page.mouse.up({ button: 'right' })
    const yaw = await page.evaluate(() => state().player.yaw)
    if (Math.abs(yaw) < 0.05) throw Error('Mouse did not turn the camera')
    console.log(captured ? 'Pointer lock aim passed' : 'Fallback drag aim passed', yaw)
    await page.keyboard.down('PageUp')
    await page.waitForFunction(() => state().player.pitch > 0.05, null, { timeout: 3000 })
    await page.keyboard.up('PageUp')
    await page.keyboard.press('Home')
    if (await page.evaluate(() => state().player.pitch !== 0)) throw Error('Camera did not recenter')
    await page.keyboard.down('Tab')
    await page.setViewportSize({ width: 960, height: 720 })
    await page.waitForTimeout(240)
    console.log('Passed movement, shooting and pause/resume checks')
  }
  if (['save', 'restart'].includes(process.argv[3])) {
    await page.evaluate(() => {
      state().kills = 5
      state().player.hp = 82
      state().player.gun = true
      state().player.shells = 17
      state().player.key = true
      state().mode = 'won'
    })
    await page.waitForFunction(() => state().saved === true, null, { timeout: 4000 })
    await page.reload()
    await page.waitForSelector('#status[hidden]', { state: 'attached', timeout: 15000 })
    await page.waitForFunction(
      () =>
        state().mode === 'ready' &&
        state().stage === 1 &&
        state().player.hp === 82 &&
        state().player.shells === 17 &&
        !state().player.key &&
        state().total.kills === 5,
      null,
      { timeout: 4000 },
    )
    if (process.argv[3] === 'restart') {
      await page.keyboard.press('n')
      await page.waitForFunction(() => state().stage === 0 && state().mode === 'play' && !state().player.gun)
    }
    await page.waitForTimeout(540)
    console.log('Saved floor survived reload', process.argv[3])
  }
  if (process.argv[3] === 'advance') {
    const target = Number(process.argv[4] || 1)
    for (let i = 0; i < target; i++) {
      await page.evaluate(() => {
        state().mode = 'won'
      })
      await page.waitForFunction(() => state().saved !== undefined && !document.pointerLockElement)
      await page.keyboard.press('Enter')
      await page.waitForFunction((stage) => state().stage === stage, i + 1, { timeout: 7000 })
      await page.waitForTimeout(360)
    }
    await page.evaluate(() => {
      state().mode = 'dead'
    })
    await page.waitForFunction(() => !document.pointerLockElement)
    await page.keyboard.press('Enter')
    await page.waitForFunction((stage) => state().stage === stage && state().mode === 'play', target, {
      timeout: 15000,
    })
    await page.waitForTimeout(560)
    console.log('Level transition and retry passed')
  }
  if (process.argv[3] === 'worker') {
    await page.evaluate(async () => {
      const worker = new Worker('./src/light-worker.js', { type: 'module' })
      const receive = (door, revision) =>
        new Promise((resolve, reject) => {
          const id = setTimeout(() => reject(Error('Lighting worker timeout')), 5000)
          worker.onerror = (event) => reject(Error(event.message))
          worker.onmessage = ({ data }) => {
            clearTimeout(id)
            if (data.revision !== revision) reject(Error('Unexpected job result'))
            const i = 9 * 5 + 2,
              j = 10,
              k = 6 * 5 + 2
            resolve(data.data[(i + data.size[0] * (j + k * data.size[1])) * 4])
          }
          worker.postMessage({
            stage: 0,
            doors: [door, 0, 0],
            lifts: [],
            lamps: [{ u: 9, v: 4, y: 3.4, cold: false }],
            revision,
          })
        })
      const before = await receive(0, 0),
        after = await receive(1, 1)
      worker.terminate()
      console.log('Gate probe', before, after)
      if (before !== 0 || after <= 0) throw Error('Incorrect occlusion')
    })
  }
  if (process.argv[3] === 'sprites')
    await fs.writeFile(
      'shots/enemies.png',
      Buffer.from((await page.evaluate(() => sheet)).split(',')[1], 'base64'),
    )
  await page.screenshot({ path: 'shots/' + (process.argv[2] || 'test') + '.png' })
} finally {
  await browser.close()
  server.close()
}
