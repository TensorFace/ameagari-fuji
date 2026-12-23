import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { route, tourLength } from '../src/tour.js'

const entry = pathToFileURL(resolve(process.argv[2] || 'Fuji.html')).href + '#inspect'
const folder = resolve(process.argv[3] || 'checks')
mkdirSync(folder, { recursive: true })
const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('External resource ' + r.url())
  })
  const until = (fn, timeout = 12000) => page.waitForFunction(fn, null, { timeout })
  const frame = (name) => page.screenshot({ path: resolve(folder, name + '.png') })
  const key = (k) => page.keyboard.press(k)
  const stats = () => page.evaluate(() => app.stats())
  const walk = async (code, fn) => {
    await page.keyboard.down(code)
    try {
      await until(fn)
    } finally {
      await page.keyboard.up(code)
    }
    await page.waitForTimeout(350)
  }
  await page.context().setOffline(true)
  await page.goto(entry)
  await until(() => window.failed || document.getElementById('loading').hidden, 60000)
  assert.equal(await page.evaluate(() => !!window.failed), false)
  assert.match(await page.title(), /Mount Fuji/)
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  const controls = await page.locator('body > :not(script)').evaluateAll((nodes) =>
    nodes.map((el) => [el.textContent, el.getAttribute('aria-label')]).flat().join(' ')
  )
  assert.doesNotMatch(controls, /\p{Script=Han}/u)
  assert.equal(await page.locator('#spots button').count(), 6)
  assert.equal(await page.locator('#tour').textContent(), 'Guided walk · 39 s')
  const samples = Array.from({ length: Math.floor(tourLength * 120) + 1 }, (_, i) => route(i / 120).slice(0, 2))
  assert.equal(
    await page.evaluate((coords) => coords.findIndex(([x, z]) => !app.walker.free(x, z)), samples),
    -1
  )
  for (let i = 1; i < 7; i++) {
    await key(String(i))
    assert.equal(await page.evaluate(() => app.walker.preset), i - 1)
    assert.ok(await page.evaluate(() => app.walker.free(app.walker.player.x, app.walker.player.z)))
  }
  await key('1')
  await page.waitForTimeout(3550)
  const outdoor = await stats()
  assert.ok(outdoor.draws > 10 && outdoor.triangles > 100000)
  await frame('01-fuji')
  await key('t')
  await until(() => app.walker.tourTime > 0.4)
  await key('h')
  assert.ok(await page.locator('#keys').isVisible())
  assert.equal(await page.locator('#tour').textContent(), 'Stop walk')
  await key('h')
  await walk('KeyA', () => app.walker.player.x < 3.2)
  assert.equal(await page.evaluate(() => app.walker.tourTime), -1)
  assert.equal(await page.locator('#tour').textContent(), 'Guided walk · 39 s')
  await key('2')
  await page.waitForTimeout(680)
  await frame('02-crossing')
  await walk('KeyW', () => app.walker.player.z < 15.15)
  assert.ok((await stats()).walked > 6)
  await key('3')
  await page.waitForTimeout(700)
  await frame('03-lot')
  await key('4')
  await page.waitForTimeout(970)
  await frame('04-vending')
  await key('5')
  await page.waitForTimeout(820)
  await frame('05-door')
  await walk('KeyW', () => app.walker.player.z < 0.54)
  assert.ok(
    await page.evaluate(() => app.world.scene.getObjectByName('AOBA / automatic door R').position.x > 0.9)
  )
  await walk('KeyW', () => app.walker.player.z < -4.25)
  await page.waitForTimeout(1350)
  const inside = await stats()
  assert.ok(inside.exposure.value < outdoor.exposure.value * 0.89)
  assert.ok(
    await page.evaluate(() => app.world.scene.getObjectByName('AOBA / automatic door R').position.x < 0.018)
  )
  await frame('06-interior')
  await page.keyboard.down('d')
  await page.waitForTimeout(1160)
  await page.keyboard.up('d')
  assert.ok((await stats()).position[0] < 0.96)
  await page.mouse.move(780, 400)
  await page.mouse.down()
  await page.mouse.move(264, 468, { steps: 12 })
  await page.mouse.up()
  await page.waitForTimeout(350)
  assert.ok(Math.abs(await page.evaluate(() => app.world.camera.rotation.y)) > 0.3)
  await key('h')
  for (const q of [1, 2, 0]) {
    await page.locator('#quality').click()
    await page.waitForTimeout(220)
    assert.equal((await stats()).quality, q)
    assert.equal(await page.locator('#quality').textContent(), 'Quality · ' + ['Auto', 'High', 'Performance'][q])
    assert.equal(await page.evaluate(() => app.world.renderer.getContext().getError()), 0)
  }
  const saved = page.waitForEvent('download')
  await page.locator('#capture').click()
  assert.match((await saved).suggestedFilename(), /\.png$/)
  assert.deepEqual(errors, [])
  console.log('Offline scene passed', await page.title(), { outdoor, inside, routePositions: samples.length })
} finally {
  await browser.close()
}
