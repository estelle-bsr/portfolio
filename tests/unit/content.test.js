// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { renderRichText } from '../../js/rich-text.js'
import { en } from '../../js/translations/en.js'
import { fr } from '../../js/translations/fr.js'

const PAGES = ['index.html', 'mentions-legales.html']
const ATTRIBUTE_KEYS = { i18nAlt: 'alt', i18nPlaceholder: 'placeholder', i18nAriaLabel: 'aria-label' }
const KEYS_USED_BY_SCRIPTS =
  /^(hero\.typewriter|experience\.readLess|projects\.showLess|contact\.(sending|captchaRequired)|chat\.(thinking|error|tooManyRequests))$/

/**
 * Lists the paths of every text of a dictionary.
 * @param {object} node Dictionary or part of it.
 * @param {string} prefix Path of the node.
 * @returns {string[]} Paths such as "hero.title".
 */
function listKeys(node, prefix = '') {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'object' && !Array.isArray(value) ? listKeys(value, `${prefix}${key}.`) : [prefix + key],
  )
}

/**
 * Parses a page of the site.
 * @param {string} page File name.
 * @returns {Document} Parsed page.
 */
function parsePage(page) {
  return new DOMParser().parseFromString(readFileSync(page, 'utf8'), 'text/html')
}

/**
 * Makes texts comparable whatever the HTML indentation.
 * @param {string} text Text to normalise.
 * @returns {string} Text without spaces.
 */
function normalise(text) {
  return text.replace(/\s+/g, '')
}

/**
 * Finds a French text.
 * @param {string} key Dot-separated path, such as "hero.title".
 * @returns {string|string[]|undefined} Text, or undefined when it does not exist.
 */
function getFrench(key) {
  return key.split('.').reduce((node, part) => node?.[part], fr)
}

describe('translations', () => {
  it('have the same keys in both languages', () => {
    expect(listKeys(en)).toEqual(expect.arrayContaining(listKeys(fr)))
    expect(listKeys(fr)).toEqual(expect.arrayContaining(listKeys(en)))
  })

  it('are all used', () => {
    const html = PAGES.map((page) => readFileSync(page, 'utf8')).join('')
    const unused = listKeys(fr).filter((key) => !html.includes(`"${key}"`) && !KEYS_USED_BY_SCRIPTS.test(key))
    expect(unused).toEqual([])
  })
})

describe.each(PAGES)('%s', (page) => {
  const html = readFileSync(page, 'utf8')
  const parsedPage = parsePage(page)

  it('contains the French texts of fr.js', () => {
    parsedPage.querySelectorAll('[data-i18n], [data-i18n-rich]').forEach((element) => {
      const expected = document.createElement('div')
      renderRichText(expected, getFrench(element.dataset.i18n ?? element.dataset.i18nRich))
      expect(normalise(element.textContent)).toBe(normalise(expected.textContent))
    })
    Object.entries(ATTRIBUTE_KEYS).forEach(([dataName, attribute]) => {
      parsedPage.querySelectorAll(`[data-${dataName.replace(/[A-Z]/g, '-$&').toLowerCase()}]`).forEach((element) => {
        expect(element.getAttribute(attribute)).toBe(getFrench(element.dataset[dataName]))
      })
    })
  })

  it('contains no inline style, script or event handler', () => {
    expect(html).not.toMatch(/\sstyle=|\son[a-z]+=|<style|<script(?![^>]*\ssrc=)/)
  })

  it('only references local files that exist', () => {
    const paths = [...html.matchAll(/(?:src|href|data-photo)="((?:assets|css|js)\/[^"]+|[\w-]+\.html)"/g)]
    paths.forEach(([, path]) => expect(existsSync(path), path).toBe(true))
  })

  it('protects the links that open a new tab', () => {
    parsedPage.querySelectorAll('[target="_blank"]').forEach((link) => expect(link.rel).toContain('noopener'))
  })
})

it('publishes no image that reveals where it was taken', () => {
  readdirSync('assets/imgs').forEach((name) => {
    expect(readFileSync(join('assets/imgs', name), 'latin1'), name).not.toMatch(/GPSLatitude|Exif\0\0/)
  })
})

it('only excludes root files from the deployment, so that "docs" never hides "assets/docs"', () => {
  const patterns = readFileSync('.vercelignore', 'utf8').trim().split('\n')
  patterns.forEach((pattern) => expect(pattern).toMatch(/^\//))
})
