import { ApiError, type ApiErrorCode } from './ApiError'

const MESSAGES: Partial<Record<ApiErrorCode, string>> = {
  NETWORK_ERROR: "Can't reach the server. Check your connection and try again.",
  MALFORMED_REQUEST: "The request couldn't be processed. Please try again.",
  RESERVATION_IN_PAST: "A reservation can't start in the past.",
  CHARGER_NOT_FOUND: "This charger doesn't exist anymore.",
  RESERVATION_NOT_FOUND: "This reservation doesn't exist.",
  RESERVATION_CONFLICT: 'This time slot is already booked. Please choose another time.',
  RESERVATION_ALREADY_CANCELLED: 'This reservation has already been cancelled.',
  RESERVATION_ALREADY_FINISHED: "This reservation has already finished, so it can't be cancelled.",
  ENERGY_DATA_UNAVAILABLE: 'The energy forecast is temporarily unavailable. Please try again later.',
}

const FALLBACK = 'Something went wrong on our side. Please try again later.'

/**
 * Turns any error into a message for the user. Messages are chosen by the backend's error code,
 * not by its text, so they stay stable and readable. For validation errors the backend's
 * detail is specific (e.g. "Charging time must be between 1 and 6 hours."), so it is shown as is.
 */
export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return FALLBACK
  }
  if (error.code === 'VALIDATION_FAILED') {
    return error.detail ?? 'Some of the entered values are invalid.'
  }
  return MESSAGES[error.code] ?? FALLBACK
}
