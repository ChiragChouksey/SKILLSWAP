import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Dev-only mirror of the Vercel serverless functions so /api/* works under `vite dev`.
function apiDevPlugin(): Plugin {
  const readBody = (req: any) =>
    new Promise<any>((resolve) => {
      let data = ''
      req.on('data', (c: any) => (data += c))
      req.on('end', () => {
        try { resolve(JSON.parse(data || '{}')) } catch { resolve({}) }
      })
    })

  return {
    name: 'skillswap-api-dev',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Content-Type', 'text/event-stream')
        res.setHeader('Cache-Control', 'no-cache')
        const body = await readBody(req)
        const history = Array.isArray(body.messages) ? body.messages.slice(-20) : []
        if (!history.length) { res.statusCode = 400; res.end(JSON.stringify({ error: 'No messages' })); return }
        try {
          const { streamChat, SYSTEM_PROMPT } = await import('./api/lib/gemini.js')
          for await (const text of streamChat({ system: body.system ?? SYSTEM_PROMPT, messages: history, context: body.context })) {
            res.write(`data: ${JSON.stringify({ text })}\n\n`)
          }
          res.write('data: [DONE]\n\n')
          res.end()
        } catch (e: any) {
          res.write(`data: ${JSON.stringify({ error: e?.message ?? 'AI error' })}\n\n`)
          res.end()
        }
      })
      server.middlewares.use('/api/live-token', async (_req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Content-Type', 'application/json')
        try {
          const { mintLiveToken } = await import('./api/lib/gemini.js')
          const { token, model } = await mintLiveToken()
          res.end(JSON.stringify({ token, model }))
        } catch (e: any) {
          res.statusCode = 503
          res.end(JSON.stringify({ error: e?.message ?? 'Voice AI unavailable' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  process.env.GEMINI_API_KEY ??= env.GEMINI_API_KEY
  process.env.GEMINI_CHAT_MODEL ??= env.GEMINI_CHAT_MODEL
  process.env.GEMINI_LIVE_MODEL ??= env.GEMINI_LIVE_MODEL
  return { plugins: [react(), apiDevPlugin()] }
})
