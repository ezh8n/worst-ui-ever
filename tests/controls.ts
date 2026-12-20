import type { Page } from 'playwright'

export const controls: Record<string, (page: Page) => Promise<void>> = {
  async password(page) {
    const root = page.locator('.p-password')
    for (const key of ['4', '5', '!', '[ ]']) {
      await root.locator(`[data-key="${key}"]`).click()
    }
    if ((await root.locator('li.valid').count()) !== 5) throw Error('Code did not satisfy all five rules')
    await root.locator('.primary').click()
  },

  async dropdown(page) {
    const menu = page.locator('.p-dropdown select')
    for (const value of ['37', '37.4', '37.42', '37.428']) {
      await menu.last().selectOption(value)
    }
  },

  async keyboard(page) {
    const root = page.locator('.p-keyboard')
    const brake = root.locator('.brake')
    if (/Stop|정지/.test(await brake.innerText())) await brake.click()
    for (const letter of 'SPIN') await root.locator(`[data-letter="${letter}"]`).click()
  },

  async timing(page) {
    const root = page.locator('.p-timing')
    const action = root.locator('.primary')
    const step = root.locator('[data-step="5"]')
    if (await step.count()) {
      for (let i = 0; i < 15; i++) await step.click()
      await action.click()
    } else {
      await action.click()
      await action.focus()
      await page.waitForFunction(() => {
        const n = Number(document.querySelector('.p-timing [role=meter]')?.getAttribute('aria-valuenow'))
        return n >= 71 && n <= 76
      })
      await page.keyboard.press('Enter')
    }
  },

  async runaway(page) {
    const runner = page.locator('.p-runaway .runner')
    await runner.focus()
    for (let i = 0; i < 5; i++) {
      if (!(await page.locator('.p-runaway .energy b').count())) break
      await page.keyboard.press('Enter')
    }
    await runner.click()
  },

  async loading(page) {
    await page.locator('.p-loading .coupon').click()
    await page.locator('.p-loading .progress-drop').click()
  },
}
