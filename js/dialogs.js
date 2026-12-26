let previouslyFocused = null

/**
 * Opens a dialog and moves the keyboard focus inside it.
 * @param {string} dialogId Identifier of the dialog.
 * @returns {void}
 */
export function openDialog(dialogId) {
  const dialog = document.getElementById(dialogId)
  previouslyFocused = document.activeElement
  dialog.classList.add('is-open')
  dialog.setAttribute('aria-hidden', 'false')
  dialog.querySelector('button').focus()
}

/**
 * Closes the open dialog, if any, and gives the focus back.
 * @returns {void}
 */
function closeDialog() {
  const dialog = document.querySelector('[role="dialog"].is-open')
  if (!dialog) return
  dialog.classList.remove('is-open')
  dialog.setAttribute('aria-hidden', 'true')
  previouslyFocused?.focus()
}

/**
 * Connects the photo buttons and every way of closing a dialog.
 * @returns {void}
 */
export function initDialogs() {
  document.querySelectorAll('[data-photo]').forEach((button) => {
    button.addEventListener('click', () => {
      document.getElementById('modal-image').src = button.dataset.photo
      openDialog('photo-modal')
    })
  })
  document.querySelectorAll('[data-close-dialog]').forEach((element) => {
    element.addEventListener('click', closeDialog)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDialog()
  })
}
