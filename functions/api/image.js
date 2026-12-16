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
  // A dedicated translation model mangled short Arabic prompts, so a chat model
  // with a strict instruction is tried first and m2m100 is only the fallback.
  const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct']
  for (const model of MODELS) {
    try {
      const out = await env.AI.run(model, {
        messages: [
          {
            role: 'system',
            content:
              'Translate the user text to English for an image generator. Reply with the translation only, no quotes, no notes.',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 200,
      })
      const text = (out?.response || '').toString().trim()
      if (text) return text
    } catch {
      /* try the next model */
    }
  }
  try {
    const out = await env.AI.run('@cf/meta/m2m100-1.2b', { text: prompt, source_lang: 'ar', target_lang: 'en' })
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

  const english = await toEnglish(env, prompt)
  try {
    // This model rejects explicit width/height and always answers 1024x1024;
    // the browser crops to the requested shape.
    const out = await env.AI.run(MODEL, { prompt: english, steps: 4 })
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
