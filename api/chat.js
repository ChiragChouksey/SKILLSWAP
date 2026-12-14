import { streamChat, SYSTEM_PROMPT } from './lib/gemini.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'content-type')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { system, messages, context } = req.body ?? {}
  const history = Array.isArray(messages) ? messages.slice(-20) : []
  if (!history.length) return res.status(400).json({ error: 'No messages' })

  try {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders?.()

    for await (const text of streamChat({ system: system ?? SYSTEM_PROMPT, messages: history, context })) {
      res.write(`data: ${JSON.stringify({ text })}\n\n`)
    }
    res.write('data: [DONE]\n\n')
    res.end()
  } catch (e) {
    if (!res.headersSent) return res.status(503).json({ error: e?.message ?? 'AI unavailable' })
    res.write(`data: ${JSON.stringify({ error: e?.message ?? 'AI error' })}\n\n`)
    res.end()
  }
}
