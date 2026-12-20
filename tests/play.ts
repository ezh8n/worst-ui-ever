import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, type Browser, type Page } from 'playwright'
import { createServer } from 'vite'
import type { Save } from '../src/state'
import { controls } from './controls'
import { motion } from './motion'
import { social } from './social'

const solutions: Record<string, (page: Page) => Promise<void>> = {
  ...controls,
  ...motion,
  ...social,
  async keypad(page) {
    const root = page.locator('.p-keypad')
    const mobile = page.viewportSize()!.width < 760
    const assist = (await saved(page)).settings.assist
    for (const digit of '4826') {
      const key = root.locator(`[data-n="${digit}"]`)
      const before = await root.locator('[data-n]').allTextContents()
      if (mobile) await key.tap()
      else await key.click()
      const after = await root.locator('[data-n]').allTextContents()
      if (assist) assert.deepEqual(after, before, 'Assist should pin the keys')
      else
        assert(
          after.every((value, i) => value !== before[i]),
          'A digit did not move',
        )
    }
    await root.locator('.verify').click()
  },
  async floor(page) {
    const root = page.locator('.p-floor')
    for (let i = 0; i < 4; i++) await root.getByRole('button', { name: '×2' }).click()
    await root.getByRole('button', { name: '−3' }).click()
    assert.equal(await root.locator('strong').textContent(), '13F')
    await root.locator('.primary').click()
  },
  async terms(page) {
    const root = page.locator('.p-terms')
    for (const i of [0, 2]) await root.locator('.contract button').nth(i).click()
    await root.locator('.primary').click()
  },
}

async function saved(page: Page): Promise<Save> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('worst-ui-ever.v1')!))
}

async function checkWidth(page: Page) {
  const width = page.viewportSize()!.width
  const actual = await page.evaluate(() => document.documentElement.scrollWidth)
  assert(actual <= width + 1, `Page overflow: ${actual}px wide in ${width}px viewport`)
}

async function checkPNG(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('[data-act="download"]').click(),
  ])
  assert.match(download.suggestedFilename(), /\.png$/i)
  const bytes = await readFile(await download.path())
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  const width = bytes.readUInt32BE(16),
    height = bytes.readUInt32BE(20)
  assert(width > 0 && height > 0 && bytes.length > 1024)
  console.log(`  Result PNG: ${width}×${height}, ${bytes.length} bytes`)
}

async function story(browser: Browser, url: string, mobile: boolean) {
  const label = mobile ? 'mobile EN + assist + reduced' : 'desktop KO'
  const page = await browser.newPage({
    viewport: mobile ? { width: 360, height: 740 } : { width: 1366, height: 820 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'no-preference',
    acceptDownloads: true,
  })
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error(msg.text())
  })
  page.setDefaultTimeout(10000)
  page.setDefaultNavigationTimeout(45000)
  let stage = 'startup'
  try {
    await page.goto(url)
    await page.locator('.p-keypad').waitFor()
    if (mobile) {
      await page.locator('header [data-act="language"]').tap()
      await page.locator('dialog [data-act="en"]').tap()
      await page.locator('header [data-act="settings"]').tap()
      for (const setting of ['assist', 'reduced']) {
        await page.locator(`#options [name="${setting}"]`).check()
      }
      await page.locator('#options button[type="submit"]').tap()
    }
    await page.evaluate(() => document.fonts.ready.then(() => true))
    assert.equal(await page.locator('html').getAttribute('lang'), mobile ? 'en' : 'ko')
    const initial = await saved(page)
    assert.equal(initial.active, 'story')
    assert.equal(initial.settings.assist, mobile)
    assert.equal(initial.settings.reduced, mobile)
    const order = initial.runs.story!.order
    assert(order.length >= 20)
    assert.deepEqual([...order].sort(), Object.keys(solutions).sort())
    for (const [i, id] of order.entries()) {
      stage = id
      const start = performance.now()
      await page.locator('.p-' + id).waitFor()
      await checkWidth(page)
      await solutions[id](page)
      const last = i === order.length - 1
      await page.locator(last ? '.result' : '#next').waitFor()
      await checkWidth(page)
      const ms = Math.round(performance.now() - start)
      console.log(`[${label}] ${i + 1}/${order.length} ${id} OK (${ms}ms)`)
      if (!last) {
        await page.locator('#next').click()
        // Confirm completed stages persist when reloading mid-run.
        if (i === 4) await page.reload()
      }
    }
    stage = 'results'
    const final = await saved(page)
    const run = final.runs.story!
    assert.equal(run.skips, 0)
    assert.equal(run.assisted, mobile)
    assert(run.ending && run.elapsed > 0 && run.clicks > 0)
    assert.equal(final.best[mobile ? 'story-assist' : 'story'], run.elapsed)
    assert.deepEqual(final.cleared, order)
    assert(final.badges.includes('collection'))
    if (!mobile) await checkPNG(page)
    assert.deepEqual(errors, [])
    console.log(`[${label}] ending=${run.ending} clicks=${run.clicks} failures=${run.failures}`)
  } catch (error) {
    console.error(`[${label}] failed at ${stage}`)
    console.error(
      await page
        .locator('body')
        .innerText({ timeout: 1500 })
        .catch(() => 'No body'),
    )
    throw error
  } finally {
    await page.close()
  }
}

async function additionalModes(browser: Browser, url: string) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'no-preference',
  })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(10000)
  await page.goto(url)
  const tap = async (s: string) => page.locator(s).first().tap()
  const act = async (s: string) => tap('[data-act="' + s + '"]')
  const selectMode = async (mode: string) => {
    await act('modes')
    await tap('[data-mode="' + mode + '"]')
  }
  const trial = async (id: string) => {
    await selectMode('sandbox')
    await tap('[data-level="' + id + '"]')
  }
  try {
    for (let i = 0; i < 4; i++) await tap('[data-n="0"]')
    await tap('.verify')
    const first = await saved(page)
    assert.equal(first.runs.story?.failures, 1)
    assert(first.badges.includes('keypad'))
    await act('hint')
    await tap('summary')
    assert.match(await page.locator('details p').innerText(), /4 →/)
    await act('close')
    await act('reset')
    await act('do-reset')
    assert.equal((await saved(page)).runs.story?.clicks, 5)
    await act('exit')
    await act('do-exit')
    await page.reload()
    await tap('.lobby [data-mode="story"]')
    assert.equal((await saved(page)).runs.story?.failures, 1)
    for (let i = 0; i < 3; i++) await act('mascot')
    await act('shortcut')
    assert.equal((await saved(page)).runs.story?.skips, 1)
    await selectMode('speed')
    await tap('[data-n="1"]')
    const speed = (await saved(page)).runs.speed!
    assert.equal(speed.order.length, 20)
    await page.reload()
    await page.waitForFunction(() => document.getElementById('clock')?.innerText !== '00:00.00')
    assert.equal((await saved(page)).runs.speed?.startedAt, speed.startedAt)
    await selectMode('story')
    await page.locator('.p-password').waitFor()
    await trial('rps')
    for (let i = 0; i < 3; i++) await tap('[data-hand="0"]')
    assert((await saved(page)).badges.includes('rps'))
    await solutions.rps(page)
    assert.equal((await saved(page)).runs.sandbox?.ending, 'practice')
    await trial('runaway')
    await tap('.runner')
    await tap('.pin')
    await tap('.runner')
    assert((await saved(page)).badges.includes('runaway'))
    await trial('physics')
    const power = page.locator('.p-physics input')
    await power.press('End')
    for (let i = 0; i < 4; i++) await power.press('ArrowLeft')
    await tap('.p-physics .primary')
    await page.locator('.result').waitFor()
    assert((await saved(page)).badges.includes('physics'))
    await selectMode('random')
    const order = (await saved(page)).runs.random!.order
    assert.equal(order.length, 7)
    assert.equal(new Set(order).size, 7)
    for (const [i, id] of order.entries()) {
      await solutions[id](page)
      if (i < order.length - 1) await tap('#next')
    }
    await page.locator('.result').waitFor()
    assert((await saved(page)).best.random > 0)
    await act('records')
    await page.locator('table').waitFor()
    await act('close')
    await act('settings')
    await act('wipe')
    await act('do-wipe')
    const fresh = await saved(page)
    assert.equal(fresh.active, 'story')
    assert.deepEqual(fresh.best, {})
    assert.equal(fresh.badges.length, 0)
    assert.deepEqual(errors, [])
    console.log('Modes, random run, progress, timers, failures, hint, shortcuts, secrets and resets OK')
  } finally {
    await page.close()
  }
}

async function speedrun(browser: Browser, url: string) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: 'no-preference',
  })
  const external: string[] = []
  page.on('request', (req) => {
    if (req.url().startsWith('http') && !req.url().startsWith(new URL(url).origin + '/'))
      external.push(req.url())
  })
  page.setDefaultTimeout(15000)
  try {
    await page.goto(url, { timeout: 60000 })
    await page.locator('[data-act=modes]').click()
    await page.locator('[data-mode=speed]').click()
    const { order } = (await saved(page)).runs.speed!
    for (const [i, id] of order.entries()) {
      await solutions[id](page)
      if (i < order.length - 1) await page.locator('#next').click()
    }
    await page.locator('.result').waitFor()
    const final = await saved(page)
    assert.equal(final.runs.speed!.ending, 'express')
    assert(final.badges.includes('speed'))
    assert(final.best.speed > 0)
    assert.deepEqual(external, [])
    await checkPNG(page)
    console.log('All 20 speedrun steps, express ending and network check OK')
  } finally {
    await page.close()
  }
}

const server = await createServer({
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false },
  logLevel: 'warn',
})
try {
  await server.listen()
  const url = server.resolvedUrls?.local[0]
  assert(url, 'Vite did not expose a local test URL')
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
  try {
    if (process.env.GAME_URL) await speedrun(browser, process.env.GAME_URL)
    else {
      await story(browser, url, false)
      await story(browser, url, true)
      await additionalModes(browser, url)
      await speedrun(browser, url)
    }
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
