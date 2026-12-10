import { ApiError } from './ApiError'
import type { ProblemDetail } from './types'

/**
 * The only place that calls fetch. URLs are relative (/api/...): in development the Vite proxy
 * and in production the reverse proxy forward them to the backend, so cookies work without CORS.
 */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
    })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR')
  }

  if (!response.ok) {
    throw await toApiError(response)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const problem = (await response.json()) as ProblemDetail
    return new ApiError(response.status, problem.code ?? 'UNKNOWN_ERROR', problem.detail, problem.errors ?? {})
  } catch {
    // A proxy in front of the backend (e.g. 502 from nginx) answers with HTML, not problem details.
    return new ApiError(response.status, response.status >= 500 ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR')
  }
}
