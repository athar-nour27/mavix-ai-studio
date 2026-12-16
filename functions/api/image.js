/**
 * Cloudflare Pages Function: text-to-image through Workers AI (FLUX).
 * The API token lives only in the project's environment variables; the browser
 * never sees it, and Workers AI's missing CORS is solved by this same function.
 *
 * POST /api/image  { prompt, width, height }
 *   -> 200 image/jpeg on success
 *   -> 503 { error } when the model or the binding is unavailable
 */
const MODEL = '@cf/black-forest-labs/flux-1-schnell'

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } })

async function toEnglish(env, prompt) {
  if (!/[\u0600-\u06FF]/.test(prompt)) return prompt
  try {
    const out = await env.AI.run('@cf/meta/m2m100-1.2b', {
      text: prompt,
      source_lang: 'ar',
      target_lang: 'en',
    })
    const text = (out?.translated_text || out?.response || '').toString().trim()
    return text || prompt
  } catch {
    return prompt
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json(503, { error: 'binding-missing' })
  let body = {}
  try {
    body = await request.json()
  } catch {
    return json(400, { error: 'bad-json' })
  }
  const prompt = (body?.prompt || '').toString().trim().slice(0, 1200)
  if (!prompt) return json(400, { error: 'empty-prompt' })
  const width = Math.min(1024, Math.max(256, Number(body?.width) || 768))
  const height = Math.min(1024, Math.max(256, Number(body?.height) || 768))

  const english = await toEnglish(env, prompt)
  try {
    const out = await env.AI.run(MODEL, { prompt: english, width, height, steps: 4 })
    const base64 = out?.image
    if (!base64) return json(503, { error: 'no-image' })
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    return new Response(bytes, {
      status: 200,
      headers: {
        'content-type': 'image/jpeg',
        'cache-control': 'no-store',
        'access-control-allow-origin': '*',
      },
    })
  } catch (err) {
    return json(503, { error: 'model-failed' })
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    },
  })
}
