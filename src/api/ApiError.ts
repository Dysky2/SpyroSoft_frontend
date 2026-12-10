import type { ErrorCode } from './types'

/** NETWORK_ERROR is frontend-only: the request never got a response from the backend. */
export type ApiErrorCode = ErrorCode | 'NETWORK_ERROR' | 'UNKNOWN_ERROR'

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly detail?: string
  readonly fieldErrors: Record<string, string>

  constructor(status: number, code: ApiErrorCode, detail?: string, fieldErrors: Record<string, string> = {}) {
    super(detail ?? code)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.detail = detail
    this.fieldErrors = fieldErrors
  }
}
