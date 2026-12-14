/* SkillSwap AI client — text chat via /api/chat (SSE) and voice via Gemini Live API. */

export interface ChatMsg {
  role: 'user' | 'model'
  text: string
}

export async function* streamChat(opts: {
  messages: ChatMsg[]
  context?: unknown
  signal?: AbortSignal
}): AsyncGenerator<string, void, unknown> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: opts.messages, context: opts.context }),
    signal: opts.signal,
  })
  if (!res.ok) {
    const t = await res.text().catch(() => '')
    throw new Error(t || `AI request failed (${res.status})`)
  }
  const reader = res.body!.getReader()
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
      if (payload === '[DONE]') return
      try {
        const j = JSON.parse(payload)
        if (j.error) throw new Error(j.error)
        if (j.text) yield j.text
      } catch (e) {
        if (e instanceof Error && e.message !== 'AI request failed') throw e
      }
    }
  }
}

/* ------------------------------ voice (Live API) --------------------------- */

export type VoiceState = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'error' | 'ended'

export interface VoiceCallbacks {
  onState?: (s: VoiceState) => void
  onUserTranscript?: (text: string) => void
  onModelTranscript?: (text: string) => void
  onAudioLevel?: (level: number) => void
}

const INPUT_RATE = 16000
const OUTPUT_RATE = 24000

export class LiveVoiceSession {
  private ws: WebSocket | null = null
  private audioCtx: AudioContext | null = null
  private stream: MediaStream | null = null
  private processor: ScriptProcessorNode | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private playbackCtx: AudioContext | null = null
  private pendingPcm: Int16Array[] = []
  private muted = false
  private cb: VoiceCallbacks
  private model = 'models/gemini-3.8-live'
  state: VoiceState = 'idle'

  constructor(cb: VoiceCallbacks = {}) {
    this.cb = cb
  }

  private setState(s: VoiceState) {
    this.state = s
    this.cb.onState?.(s)
  }

  async start(systemPrompt: string) {
    this.setState('connecting')
    const tokRes = await fetch('/api/live-token', { method: 'POST' })
    if (!tokRes.ok) throw new Error((await tokRes.json().catch(() => ({}))).error ?? 'Voice token failed')
    const { token, model } = await tokRes.json()
    this.model = model

    this.ws = new WebSocket(
      `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(token)}`,
    )

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Voice connection timed out')), 15000)
      this.ws!.onopen = () => { clearTimeout(timer); resolve() }
      this.ws!.onerror = () => { clearTimeout(timer); reject(new Error('Voice connection failed')) }
    })

    this.ws.onmessage = (e) => this.handleMessage(e)
    this.ws.onclose = () => { if (this.state !== 'ended') this.setState('ended') }

    this.send({
      setup: {
        model: this.model,
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
        systemInstruction: { parts: [{ text: systemPrompt }] },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        realtimeInputConfig: { automaticActivityDetection: { disabled: false } },
      },
    })

    // mic capture
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
    })
    this.audioCtx = new AudioContext({ sampleRate: INPUT_RATE })
    this.source = this.audioCtx.createMediaStreamSource(this.stream)
    this.processor = this.audioCtx.createScriptProcessor(4096, 1, 1)
    this.processor.onaudioprocess = (ev) => {
      if (this.muted || this.state === 'ended' || this.state === 'error') return
      const input = ev.inputBuffer.getChannelData(0)
      // RMS level for visualiser
      let sum = 0
      for (let i = 0; i < input.length; i += 16) sum += input[i] * input[i]
      this.cb.onAudioLevel?.(Math.min(1, Math.sqrt(sum / (input.length / 16)) * 4))
      const pcm = floatToPcm16(input)
      this.sendAudio(pcm)
    }
    this.source.connect(this.processor)
    this.processor.connect(this.audioCtx.destination)

    this.playbackCtx = new AudioContext({ sampleRate: OUTPUT_RATE })
    this.setState('listening')
  }

  private handleMessage(e: MessageEvent) {
    const read = async () => {
      let data: any = e.data
      if (data instanceof Blob) data = await data.text()
      try { data = JSON.parse(data) } catch { return }

      if (data.setupComplete) { this.setState('listening'); return }
      if (data.sessionResumptionUpdate) return
      const sc = data.serverContent
      if (!sc) return

      if (sc.inputTranscription?.text) this.cb.onUserTranscript?.(sc.inputTranscription.text)
      if (sc.outputTranscription?.text) this.cb.onModelTranscript?.(sc.outputTranscription.text)

      const parts = sc.modelTurn?.parts ?? []
      for (const p of parts) {
        if (p.inlineData?.data && p.inlineData.mimeType?.startsWith('audio/pcm')) {
          this.setState('speaking')
          this.pendingPcm.push(base64ToPcm16(p.inlineData.data))
        }
      }
      if (sc.generationComplete || sc.turnComplete) {
        this.flushPlayback()
        if (sc.turnComplete) this.setState('listening')
      }
    }
    void read()
  }

  private send(msg: object) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg))
  }

  private sendAudio(pcm: Int16Array) {
    this.send({ realtimeInput: { audio: { data: pcm16ToBase64(pcm), mimeType: `audio/pcm;rate=${INPUT_RATE}` } } })
  }

  sendText(text: string) {
    this.send({ clientContent: { turns: [{ role: 'user', parts: [{ text }] }], turnComplete: true } })
    this.setState('thinking')
  }

  setMuted(m: boolean) {
    this.muted = m
  }

  private flushPlayback() {
    if (!this.pendingPcm.length || !this.playbackCtx) return
    const total = this.pendingPcm.reduce((s, c) => s + c.length, 0)
    const merged = new Int16Array(total)
    let off = 0
    for (const c of this.pendingPcm) { merged.set(c, off); off += c.length }
    this.pendingPcm = []
    const buf = this.playbackCtx.createBuffer(1, merged.length, OUTPUT_RATE)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < merged.length; i++) ch[i] = merged[i] / 32768
    const src = this.playbackCtx.createBufferSource()
    src.buffer = buf
    src.connect(this.playbackCtx.destination)
    src.onended = () => { if (this.state === 'speaking') this.setState('listening') }
    src.start()
  }

  async stop() {
    this.setState('ended')
    try { this.ws?.close() } catch { /* noop */ }
    try { this.processor?.disconnect() } catch { /* noop */ }
    try { this.source?.disconnect() } catch { /* noop */ }
    this.stream?.getTracks().forEach((t) => t.stop())
    try { await this.audioCtx?.close() } catch { /* noop */ }
    try { await this.playbackCtx?.close() } catch { /* noop */ }
    this.ws = null
    this.stream = null
    this.audioCtx = null
    this.playbackCtx = null
    this.processor = null
    this.source = null
    this.pendingPcm = []
  }
}

/* ------------------------------ PCM helpers -------------------------------- */

function floatToPcm16(input: Float32Array): Int16Array {
  const out = new Int16Array(input.length)
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]))
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff
  }
  return out
}

function pcm16ToBase64(pcm: Int16Array): string {
  const bytes = new Uint8Array(pcm.buffer)
  let bin = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  return btoa(bin)
}

function base64ToPcm16(b64: string): Int16Array {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Int16Array(bytes.buffer)
}
