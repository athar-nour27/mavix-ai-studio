/**
 * Modular AI provider registry.
 *
 * This MVP ships with ZERO providers on purpose: no AI API is free without a
 * card or a paid account, and the build must never fake a generation result.
 * The UI reads `aiStatus()` and shows the honest "unavailable" state.
 *
 * To plug a provider in later, run it behind a server function/proxy that holds
 * the key (never in frontend code) and register it here:
 *
 *   registerProvider({
 *     id: 'my-proxy',
 *     label: 'My proxy',
 *     kind: 'writing',
 *     free: false,
 *     call: async (prompt) => {
 *       const res = await fetch('/api/ai', { method: 'POST', body: JSON.stringify({ prompt }) })
 *       if (!res.ok) throw new Error('provider-failed')
 *       return (await res.json()).text as string
 *     },
 *   })
 */
export interface AIProvider {
  id: string
  label: string
  kind: 'writing' | 'image' | 'audio'
  free: boolean
  call: (prompt: string, opts?: Record<string, unknown>) => Promise<string>
}

const registry: AIProvider[] = []

export function registerProvider(provider: AIProvider): void {
  if (!registry.some((p) => p.id === provider.id)) registry.push(provider)
}

export function listProviders(): AIProvider[] {
  return [...registry]
}

export function isAvailable(id: string): boolean {
  return registry.some((p) => p.id === id)
}

export async function generate(id: string, prompt: string): Promise<string> {
  const provider = registry.find((p) => p.id === id)
  if (!provider) throw new Error('NO_PROVIDER')
  const out = await provider.call(prompt)
  if (!out || !out.trim()) throw new Error('EMPTY_RESULT')
  return out
}

export interface AIStatus {
  available: boolean
  providers: number
  reason: string
}

export function aiStatus(): AIStatus {
  return {
    available: registry.length > 0,
    providers: registry.length,
    reason:
      registry.length > 0
        ? 'A provider is registered and reachable.'
        : 'No AI provider is configured. Free AI APIs require a card or a paid account, and this build does not fake output.',
  }
}
