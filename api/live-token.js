import { mintLiveToken } from './lib/gemini.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'content-type')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const { token, model } = await mintLiveToken()
    res.status(200).json({ token, model })
  } catch (e) {
    res.status(503).json({ error: e?.message ?? 'Voice AI unavailable' })
  }
}
