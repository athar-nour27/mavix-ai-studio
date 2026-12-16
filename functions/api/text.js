/**
 * Cloudflare Pages Function: text generation through Workers AI.
 * No key reaches the browser; the binding lives in the Pages project.
 *
 * POST /api/text  { prompt, system }
 *   -> 200 { text } | 503 { error }
 */
// Workers AI retires models without notice, so a small chain is tried in order.
const MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/mistralai/mistral-small-3.1-24b-instruct',
]

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' },
  })

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json(503, { error: 'binding-missing' })
  let body = {}
  try {
    body = await request.json()
  } catch {
    return json(400, { error: 'bad-json' })
  }
  const prompt = (body?.prompt || '').toString().trim().slice(0, 4000)
  const system = (body?.system || '').toString().trim().slice(0, 1000)
  if (!prompt) return json(400, { error: 'empty-prompt' })

  const arabic = /[\u0600-\u06FF]/.test(prompt)
  const guard = arabic
    ? 'أجب بالعربية الفصحى السليمة فقط. لا تستخدم أي حروف لاتينية أو رموز من لغات أخرى.'
    : 'Answer in the language the user wrote in.'
  const messages = []
  messages.push({ role: 'system', content: system ? `${system}\n${guard}` : guard })
  messages.push({ role: 'user', content: prompt })

  for (const model of MODELS) {
    try {
      const out = await env.AI.run(model, { messages, max_tokens: 700 })
      const text = (out?.response || '').toString().trim()
      if (!text) continue
      // An Arabic answer must not contain stray Latin words or broken glyphs;
      // when it does, another model is asked instead of shipping it.
      // Any Latin word inside an Arabic answer is the corruption seen in review,
      // so the answer is discarded and another model is asked.
      if (arabic && /[A-Za-z]{2,}/.test(text)) continue
      return json(200, { text, model })
    } catch {
      /* try the next model */
    }
  }
  return json(503, { error: 'all-models-failed' })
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
