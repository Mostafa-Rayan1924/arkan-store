/**
 * The single seam between the UI and the data source.
 * Today everything resolves through the mock repositories in src/mocks.
 * To move to the real API: set VITE_DATA_SOURCE=api and VITE_API_URL, then
 * each service's `remote` branch takes over. Components never change.
 */
export const DATA_SOURCE: 'mock' | 'api' =
  (import.meta.env.VITE_DATA_SOURCE as 'mock' | 'api' | undefined) ?? 'mock'

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined) ?? 'https://api.arkan.example'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  })
  if (!response.ok) {
    throw new ApiError(`فشل الاتصال بالخادم (${response.status})`, response.status)
  }
  return (await response.json()) as T
}
