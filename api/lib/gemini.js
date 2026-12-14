// Shared Gemini helpers used by Vercel functions (api/*.js) and the Vite dev middleware.

export const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || 'gemini-3.5-flash-lite'
export const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || 'models/gemini-3.8-live'
export const API_KEY = process.env.GEMINI_API_KEY

export const SYSTEM_PROMPT = `You are SkillSwap AI — the friendly learning companion inside SkillSwap, a peer-to-peer skill exchange platform for college students where members teach each other and trade time credits instead of money.

Key rules to explain accurately:
- Every new member starts with 10 credits.
- Booking a session deducts credits immediately; the mentor is paid only after the session is marked Completed.
- Cancelling 2+ hours before start refunds 100%; under 2 hours refunds 50% rounded down.
- Learners can have max 3 active bookings; sessions cannot overlap; you cannot book your own offer.
- After a completed session the learner can rate the mentor 1-5 stars once.
- Credits cost 1-5 per session.

You can see the member's live SkillSwap context (balance, sessions, offers) provided in the user turn. Use it for specific accurate answers. Never claim to perform actions (book, cancel, pay) yourself — guide the user to the right page. You may suggest skills, explain features, help write offer descriptions, suggest roadmaps and study tips. Keep answers concise and warm. Support English, Hindi, Hinglish and multilingual users.`

/** Async generator yielding text deltas from Gemini streamGenerateContent. */
export async function* streamChat({ system, messages, context }) {
  if (!API_KEY) throw new Error('GEMINI_API_KEY not configured')
  const history = (Array.isArray(messages) ? messages : []).slice(-20)
  const contents = history.map((m) => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: String(m.text ?? '') }],
  }))
  const prompt = [
    system ?? SYSTEM_PROMPT,
    context ? `\n\nCurrent user context (JSON):\n${JSON.stringify(context)}` : '',
  ].join('\n')

  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${CHAT_MODEL}:streamGenerateContent?alt=sse&key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      }),
    },
  )
  if (!upstream.ok || !upstream.body) {
    const t = await upstream.text().catch(() => '')
    throw new Error(`Gemini ${upstream.status}: ${t.slice(0, 200)}`)
  }

  const reader = upstream.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() ?? ''
    for (const line of lines) {
      const t = line.trim()
      if (!t.startsWith('data:')) continue
      const payload = t.slice(5).trim()
      if (!payload || payload === '[DONE]') continue
      try {
        const json = JSON.parse(payload)
        const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('')
        if (text) yield text
      } catch { /* skip */ }
    }
  }
}

/** Mint a single-use ephemeral token for the Gemini Live API. */
export async function mintLiveToken() {
  if (!API_KEY) throw new Error('GEMINI_API_KEY not configured')
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
    method: 'POST',
    headers: { 'x-goog-api-key': API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uses: 1,
      expireTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      newSessionExpireTime: new Date(Date.now() + 60 * 1000).toISOString(),
    }),
  })
  const data = await res.json()
  if (!res.ok || !data.name) throw new Error(data?.error?.message ?? 'Token mint failed')
  return { token: data.name, model: LIVE_MODEL }
}
