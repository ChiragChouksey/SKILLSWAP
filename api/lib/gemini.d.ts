export function getApiKey(): string
export const SYSTEM_PROMPT: string
export function streamChat(opts: { system?: string; messages: { role: string; text: string }[]; context?: string }): AsyncGenerator<string, void, unknown>
export function mintLiveToken(): Promise<{ token: string; model: string }>
