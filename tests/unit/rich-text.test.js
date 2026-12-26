// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { renderRichText } from '../../js/rich-text.js'

/**
 * Renders a text in a new element.
 * @param {string} text Text to render.
 * @returns {string} Resulting HTML.
 */
function render(text) {
  const element = document.createElement('div')
  renderRichText(element, text)
  return element.innerHTML
}

it('renders bold text, line breaks and lists', () => {
  expect(render('Un **mot**\nsuite')).toBe('Un <strong>mot</strong><br>suite')
  expect(render('Liste\n- un\n- **deux**\nfin')).toBe('Liste<ul><li>un</li><li><strong>deux</strong></li></ul>fin')
})

it('never creates HTML from the text', () => {
  expect(render('**<img src=x onerror=alert(1)>**')).toBe('<strong>&lt;img src=x onerror=alert(1)&gt;</strong>')
})
