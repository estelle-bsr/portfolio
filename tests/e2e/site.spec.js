import { expect, test } from '@playwright/test'

const CAPTCHA_STUB = `
  window.hcaptcha = { render: () => 0, getResponse: () => 'token', reset: () => { window.captchaResets = (window.captchaResets ?? 0) + 1 } }
  window.onCaptchaLoaded()
`

/**
 * Replaces hCaptcha with a stub that is always solved.
 * @param {import('@playwright/test').Page} page Browser page.
 * @returns {Promise<void>} Resolves once the stub is ready.
 */
async function stubCaptcha(page) {
  await page.route('https://js.hcaptcha.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: CAPTCHA_STUB }),
  )
}

/**
 * Fills the contact form and submits it.
 * @param {import('@playwright/test').Page} page Browser page.
 * @returns {Promise<void>} Resolves once the form is submitted.
 */
async function submitContactForm(page) {
  const captchaLoaded = page.waitForResponse('https://js.hcaptcha.com/**')
  await page.getByLabel('Nom').fill('Ada')
  await captchaLoaded
  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Message', { exact: true }).fill('Bonjour')
  await page.getByRole('button', { name: 'Envoyer le message' }).click()
}

test('loads without error or third-party request', async ({ page }) => {
  const problems = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()))
  page.on('request', (request) => {
    if (/^http/.test(request.url()) && !request.url().startsWith('http://localhost')) problems.push(request.url())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.goto('/mentions-legales.html', { waitUntil: 'networkidle' })
  expect(problems).toEqual([])
})

test('shows its texts without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Future ingénieure')
  await expect(page.locator('.hero-stats')).toHaveCSS('opacity', '1')
  await expect(page.locator('.stat-num').nth(1)).toHaveText('14')
})

test('shows its texts without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Future ingénieure')
  await context.close()
})

test('switches language and theme', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile) await page.getByRole('button', { name: 'Ouvrir le menu' }).click()
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.link-confidential').first()).toHaveText('Confidential project')
  await page.locator('#theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('switches the language of the legal page', async ({ page }) => {
  await page.goto('/mentions-legales.html')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Mentions légales/)
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Legal notice/)
})

test('shows the three personal projects, then all of them on demand', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.project-card:visible')).toHaveCount(3)
  await expect(page.locator('.project-badge:visible')).toHaveCount(3)
  await page.getByRole('button', { name: 'Voir tous les projets' }).click()
  await expect(page.locator('.project-card:visible')).toHaveCount(14)
  await expect(page.locator('.project-card').last()).toHaveCSS('opacity', '1')
  await page.getByRole('button', { name: 'Voir moins de projets' }).click()
  await expect(page.locator('.project-card:visible')).toHaveCount(3)
})

test('puts every card in its final position after its entrance', async ({ page }) => {
  await page.goto('/')
  for (const section of await page.locator('main > .section').all()) {
    await section.evaluate((element) => element.scrollIntoView({ behavior: 'instant' }))
    for (const card of await section.locator('.glass-card:visible').all()) {
      await expect(card).toHaveCSS('opacity', '1')
      await expect(card).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)
    }
  }
})

test('asks search engines not to index the site', async ({ request }) => {
  const response = await request.get('/')
  expect(response.headers()['x-robots-tag']).toContain('noindex')
})

test('never cuts a description that has no "read more" button', async ({ page }) => {
  await page.goto('/')
  for (const item of await page.locator('.timeline-item').all()) {
    if ((await item.locator('.btn-read-more').count()) > 0) continue
    const isCut = await item.locator('.timeline-desc').evaluate((text) => text.scrollHeight > text.clientHeight + 1)
    expect(isCut).toBe(false)
  }
})

test('offers the resume from the first screen', async ({ page, request }) => {
  await page.goto('/')
  const link = page.locator('.hero').getByRole('link', { name: 'Télécharger mon CV' })
  await expect(link).toHaveAttribute('download', 'CV-Estelle-Boisserie.pdf')
  expect((await request.get(await link.getAttribute('href'))).status()).toBe(200)
})

test('filters the timeline and expands a description', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Bénévolat', exact: false }).first().click()
  await expect(page.locator('.timeline-item:visible')).toHaveCount(3)
  const readMore = page.locator('.timeline-item:visible .btn-read-more').first()
  await readMore.click()
  await expect(readMore).toHaveAttribute('aria-expanded', 'true')
})

test('opens a photo and closes it with Escape', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-photo]').first().click()
  await expect(page.locator('#modal-image')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#modal-image')).toBeHidden()
})

test('sends the contact form', async ({ page }) => {
  await stubCaptcha(page)
  let sentForm
  await page.route('/api/contact', (route) => {
    sentForm = route.request().postDataJSON()
    return route.fulfill({ json: { success: true } })
  })
  await page.goto('/')
  await submitContactForm(page)
  await expect(page.getByText('Message envoyé !')).toBeVisible()
  expect(sentForm).toEqual({
    name: 'Ada',
    email: 'ada@example.com',
    message: 'Bonjour',
    website: '',
    captchaToken: 'token',
  })
})

test('keeps the message and resets the captcha when sending fails', async ({ page }) => {
  await stubCaptcha(page)
  await page.route('/api/contact', (route) => route.fulfill({ status: 502, json: { error: 'email_not_sent' } }))
  await page.goto('/')
  await submitContactForm(page)
  await expect(page.getByText('Une erreur est survenue')).toBeVisible()
  await expect(page.locator('#message')).toHaveValue('Bonjour')
  expect(await page.evaluate(() => window.captchaResets)).toBe(1)
})

test('answers in the chat without interpreting HTML', async ({ page }) => {
  await page.route('/api/chat', (route) => route.fulfill({ json: { reply: '**Python** <img src=x id=injected>' } }))
  await page.goto('/')
  await page.getByRole('button', { name: "Ouvrir l'assistant IA" }).click()
  await expect(page.getByText('Vous échangez avec une IA')).toBeVisible()
  await page.getByLabel('Votre question').fill('Compétences ?')
  await page.keyboard.press('Enter')
  await expect(page.locator('.bot-message strong')).toHaveText('Python')
  await expect(page.locator('#injected')).toHaveCount(0)
})

test('explains that the chat is unavailable', async ({ page }) => {
  await page.route('/api/chat', (route) => route.fulfill({ status: 429, json: { error: 'too_many_requests' } }))
  await page.goto('/')
  await page.getByRole('button', { name: "Ouvrir l'assistant IA" }).click()
  await page.getByLabel('Votre question').fill('Compétences ?')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Veuillez patienter quelques minutes')).toBeVisible()
})
