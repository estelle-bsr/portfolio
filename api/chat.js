import { GoogleGenAI, ThinkingLevel } from '@google/genai'
import { createPostHandler } from './_lib/http.js'
import { SYSTEM_PROMPT } from './_lib/prompt.js'
import { MAX_CHAT_MESSAGE_LENGTH, readChatHistory, readText } from './_lib/validation.js'

const CHAT_MODEL = 'gemini-3-flash-preview'
// Preview models are not served by "v1", the default version of the SDK.
const GEMINI_API_VERSION = 'v1beta'
const MAX_OUTPUT_TOKENS = 4096
const REPLY_TIMEOUT_MS = 20_000
const CHAT_LIMITS = { maxRequests: 20, windowMs: 10 * 60 * 1000 }

/**
 * Answers a question about the resume with Gemini.
 * @param {object} request Incoming request.
 * @param {object} response Outgoing response.
 * @returns {Promise<void>} JSON response: { reply } or { error }.
 */
async function handleChat(request, response) {
  const message = readText(request.body?.message, MAX_CHAT_MESSAGE_LENGTH)
  if (!message) return response.status(400).json({ error: 'invalid_message' })

  if (!process.env.GEMINI_API_KEY) {
    console.error('Missing GEMINI_API_KEY.')
    return response.status(500).json({ error: 'server_error' })
  }

  const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: GEMINI_API_VERSION })
  const { text } = await gemini.models.generateContent({
    model: CHAT_MODEL,
    contents: [...readChatHistory(request.body.history), { role: 'user', parts: [{ text: message }] }],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      abortSignal: AbortSignal.timeout(REPLY_TIMEOUT_MS),
    },
  })
  if (!text) return response.status(502).json({ error: 'empty_reply' })
  return response.status(200).json({ reply: text })
}

export default createPostHandler(CHAT_LIMITS, handleChat)
