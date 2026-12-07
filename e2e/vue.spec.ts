import { test, expect } from '@playwright/test'

test('visits the app root url', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('body')).toBeVisible()
})

test('adds participants and splits the remainder from the mobile tab bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const mobileTabBar = page.locator('.mobile-tabbar')
  await expect(mobileTabBar).toBeVisible()
  await expect
    .poll(() => mobileTabBar.evaluate((element) => getComputedStyle(element).position))
    .toBe('fixed')

  await mobileTabBar.getByRole('link', { name: 'People' }).click()
  for (const name of ['W1', 'W2', 'W3']) {
    await page.locator('#person-name').fill(name)
    await page.getByRole('button', { name: /Add person/ }).click()
  }

  await mobileTabBar.getByRole('link', { name: 'Expenses' }).click()
  await page.locator('.form-grid select').first().selectOption('W1')
  await page.locator('.form-grid input[type="number"]').fill('20.01')
  await page.getByPlaceholder('Dinner by the river').fill('Dinner')
  await page.locator('.share-row select').first().selectOption('W1')
  await page.locator('.share-amount input').first().fill('10')
  await page.getByRole('button', { name: 'W2', exact: true }).click()
  await page.getByRole('button', { name: 'W3', exact: true }).click()
  await page.getByRole('button', { name: /Split between 2/ }).click()

  await expect
    .poll(() => page.locator('.share-amount input').evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value)))
    .toEqual(['10', '5.01', '5'])
  await page.getByRole('button', { name: /Save expense/ }).click()
  await expect(page.locator('.cost-title-row h3')).toHaveText('Dinner')
})

test('allows an offline exchange-rate override and remembers dark mode', async ({ page }) => {
  await page.route('https://api.exchangerate-api.com/**', (route) => route.abort())
  await page.goto('/summary')

  await expect(page.getByRole('status')).toContainText('Could not get a live rate')
  const rateInput = page.getByLabel('Pounds per euro')
  await expect(rateInput).toHaveAttribute('min', '0.0001')
  await rateInput.fill('0.91')
  await expect.poll(() => rateInput.evaluate((input) => (input as HTMLInputElement).validity.valid)).toBe(true)
  await page.getByRole('button', { name: 'Save rate' }).click()
  await expect(page.locator('.rate-status')).toHaveText('Your rate')
  await expect(page.locator('.rate-error')).toHaveCount(0)

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--page').trim()))
    .toBe('#1d1820')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByLabel('Pounds per euro')).toHaveValue('0.91')
  await expect(page.locator('.rate-status')).toHaveText('Your rate')
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
})
