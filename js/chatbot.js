import { postJson } from './api-client.js'
import { translate } from './i18n.js'
import { renderRichText } from './rich-text.js'

const PROMPT_PREFIX = 'estelle_ia@portfolio:~$'
const TOO_MANY_REQUESTS = 429

/**
 * Adds a message to the conversation.
 * @param {string} text Message text.
 * @param {'user'|'bot'|'typing'} kind Who speaks, or "typing" for the waiting message.
 * @returns {HTMLElement} Element added to the conversation.
 */
function addMessage(text, kind) {
  const conversation = document.getElementById('chat-messages')
  const message = document.createElement('div')
  message.className = kind === 'user' ? 'message user-message' : 'message bot-message'
  message.classList.toggle('typing-indicator', kind === 'typing')

  if (kind === 'user') {
    message.textContent = text
  } else {
    const prefix = document.createElement('span')
    prefix.className = 'prompt-prefix'
    prefix.textContent = PROMPT_PREFIX
    const content = document.createElement('div')
    content.className = 'message-content'
    renderRichText(content, text)
    message.append(prefix, content)
  }
  conversation.append(message)
  conversation.scrollTop = conversation.scrollHeight
  return message
}

/**
 * Sends a question to the assistant and displays its answer.
 * @param {string} question Visitor question.
 * @param {{ role: string, text: string }[]} history Previous messages; the new exchange is added to it on success.
 * @returns {Promise<void>} Resolves once the answer or an error is displayed.
 */
async function askQuestion(question, history) {
  addMessage(question, 'user')
  const waitingMessage = addMessage(translate('chat.thinking'), 'typing')
  try {
    const { reply } = await postJson('/api/chat', { message: question, history })
    history.push({ role: 'user', text: question }, { role: 'model', text: reply })
    addMessage(reply, 'bot')
  } catch (error) {
    addMessage(translate(error.status === TOO_MANY_REQUESTS ? 'chat.tooManyRequests' : 'chat.error'), 'bot')
  } finally {
    waitingMessage.remove()
  }
}

/**
 * Opens or closes the chat window.
 * @returns {void}
 */
function toggleChat() {
  const chatWindow = document.getElementById('chat-window')
  const isOpen = chatWindow.classList.toggle('is-active')
  chatWindow.setAttribute('aria-hidden', String(!isOpen))
  const toggleButton = document.getElementById('chat-toggle-btn')
  toggleButton.setAttribute('aria-expanded', String(isOpen))
  if (isOpen) document.getElementById('chat-input').focus()
  else toggleButton.focus()
}

/**
 * Connects the AI assistant window.
 * @returns {void}
 */
export function initChatbot() {
  const form = document.getElementById('chat-form')
  if (!form) return
  const input = document.getElementById('chat-input')
  const sendButton = form.querySelector('[type="submit"]')
  const history = []

  document.getElementById('chat-toggle-btn').addEventListener('click', toggleChat)
  document.getElementById('chat-close-btn').addEventListener('click', toggleChat)
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const question = input.value.trim()
    if (!question || sendButton.disabled) return
    input.value = ''
    sendButton.disabled = true
    await askQuestion(question, history)
    sendButton.disabled = false
  })
}
