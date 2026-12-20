import type { Locator, Page } from 'playwright'

async function center(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Missing puzzle control')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

export const motion: Record<string, (page: Page) => Promise<void>> = {
  async gravity(page) {
    for (const key of 'LLAF') {
      await page.locator('.p-gravity .drop-keys').getByRole('button', { name: key, exact: true }).click()
    }
  },
  async physics(page) {
    const slider = page.locator('.p-physics input[type=range]')
    await slider.press('Home')
    for (let i = 0; i < 20; i++) await slider.press('ArrowRight')
    await page.locator('.p-physics .primary').click()
  },
  async maze(page) {
    const root = page.locator('.p-maze')
    await root.locator('svg').scrollIntoViewIfNeeded()
    const dots = root.locator('svg circle')
    const start = await center(dots.first())
    await page.mouse.move(start.x, start.y)
    await page.mouse.down()
    for (const n of [2, 7, 6, 11, 13, 18, 17, 27, 29]) {
      const point = await center(dots.nth(n))
      await page.mouse.move(point.x, point.y, { steps: 5 })
    }
    await page.mouse.up()
  },
  async windows(page) {
    const desk = page.locator('.p-windows .photo-desk')
    await desk.scrollIntoViewIfNeeded()
    for (const [pane, slot] of [2, 0, 1].entries()) {
      const from = await center(desk.locator('.pane').nth(pane))
      const to = await center(desk.locator('.dock').nth(slot))
      await page.mouse.move(from.x, from.y)
      await page.mouse.down()
      await page.mouse.move(to.x, to.y, { steps: 6 })
      await page.mouse.up()
    }
  },
  async draw(page) {
    const svg = page.locator('.p-draw .signature svg')
    const mode = page.locator('.p-draw .signature-tools button')
    if ((await mode.getAttribute('aria-pressed')) === 'true') await mode.click()
    await svg.scrollIntoViewIfNeeded()
    const pins = svg.locator('circle')
    const start = await center(pins.first())
    await page.mouse.move(start.x, start.y)
    await page.mouse.down()
    for (const n of [1, 2, 3, 4, 0]) {
      const point = await center(pins.nth(n))
      await page.mouse.move(point.x, point.y, { steps: 8 })
    }
    await page.mouse.up()
  },
}
