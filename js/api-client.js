/**
 * Sends JSON to one of the site's functions.
 * @param {string} path Function path, such as "/api/chat".
 * @param {object} data Data to send.
 * @returns {Promise<object>} JSON response. Rejects with an error holding the HTTP status when the call fails.
 */
export async function postJson(path, data) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw Object.assign(new Error(`${path} failed`), { status: response.status })
  return response.json()
}
