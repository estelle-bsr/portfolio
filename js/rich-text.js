const BOLD_SEGMENT = /\*\*(.+?)\*\*/
const LIST_ITEM = /^[-*]\s+/

/**
 * Adds a line to an element, turning **segments** into bold text.
 * @param {HTMLElement} parent Element that receives the line.
 * @param {string} line Text without line breaks.
 * @returns {void}
 */
function appendLine(parent, line) {
  line.split(BOLD_SEGMENT).forEach((segment, index) => {
    // split() with one capture group puts the captured (bold) segments at odd positions.
    if (index % 2 === 0) return parent.append(segment)
    const strong = document.createElement('strong')
    strong.textContent = segment
    parent.append(strong)
  })
}

/**
 * Displays text with minimal markup: **bold**, line breaks and "- " lists.
 * Everything is added as text nodes, so the content can never inject HTML.
 * @param {HTMLElement} element Element whose content is replaced.
 * @param {string} text Text to display.
 * @returns {void}
 */
export function renderRichText(element, text) {
  element.replaceChildren()
  let list = null
  text.split('\n').forEach((line, index) => {
    if (LIST_ITEM.test(line)) {
      if (!list) {
        list = document.createElement('ul')
        element.append(list)
      }
      const item = document.createElement('li')
      appendLine(item, line.replace(LIST_ITEM, ''))
      list.append(item)
      return
    }
    if (index > 0 && !list) element.append(document.createElement('br'))
    list = null
    appendLine(element, line)
  })
}
