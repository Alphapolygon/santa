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
    if (name === 'src/main.js' && process.argv[3] === 'verify')
      content = content.toString() + '\nglobalThis.state=()=>game'
    if (name === 'index.html' && replay)
      content = content.toString().replace('./src/main.js', './tools/frame.js')
    if (name === 'src/main.js' && process.argv[3] === 'gl')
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
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } })
  page.on('console', (m) => console.log(m.text().slice(0, 500)))
  page.once('pageerror', (e) => {
    console.error(e)
    process.exitCode = 1
  })
  await page.goto(
    'http://127.0.0.1:' +
      server.address().port +
      '/?t=' +
      process.argv[4] +
      '&stage=' +
      (process.argv[5] || 0) +
      (process.argv[6] ? '&map' : ''),
  )
  await page.waitForSelector('#status[hidden]', { state: 'attached', timeout: 12000 })
  await page.waitForTimeout(700)
  if (process.argv[3] === 'walk') {
    await page.mouse.click(576, 324)
    await page.keyboard.down('w')
    await page.waitForTimeout(Number(process.argv[4]) || 1700)
    await page.keyboard.up('w')
  }
  if (process.argv[3] === 'play') {
    await page.mouse.click(576, 324)
    await page.keyboard.down('w')
    await page.waitForTimeout(770)
    await page.keyboard.up('w')
    await page.mouse.down()
    await page.waitForTimeout(365)
  }
  if (process.argv[3] === 'verify') {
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
    await page.waitForTimeout(140)
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => state().mode === 'play')
    await page.keyboard.down('Tab')
    await page.setViewportSize({ width: 960, height: 720 })
    await page.waitForTimeout(240)
    console.log('Passed movement, shooting and pause/resume checks')
  }
  await page.screenshot({ path: 'shots/' + (process.argv[2] || 'test') + '.png' })
} finally {
  await browser.close()
  server.close()
}
