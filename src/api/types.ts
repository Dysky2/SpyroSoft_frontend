/** Types mirror the API contract in the backend README. Times are UTC ISO-8601 strings. */

export type Fuel = 'biomass' | 'coal' | 'gas' | 'hydro' | 'imports' | 'nuclear' | 'other' | 'solar' | 'wind'

export interface DailyEnergyMix {
  date: string
  cleanEnergyPercent: number | null
  sources: Partial<Record<Fuel, number>>
  intervalCount: number
}

export interface ChargingWindow {
  start: string
  end: string
  cleanEnergyPercent: number
}

export interface Charger {
  id: number
  code: string
  name: string
  location: string
}

export type ReservationStatus = 'ACTIVE' | 'CANCELLED'

export interface Reservation {
  id: string
  chargerId: number
  startTime: string
  endTime: string
  status: ReservationStatus
  createdAt: string
}

export interface CreateReservationRequest {
  chargerId: number
  startTime: string
  durationHours: number
}

export interface BookedSlot {
  startTime: string
  endTime: string
  mine: boolean
}

export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'MALFORMED_REQUEST'
  | 'RESERVATION_IN_PAST'
  | 'NOT_FOUND'
  | 'CHARGER_NOT_FOUND'
  | 'RESERVATION_NOT_FOUND'
  | 'METHOD_NOT_ALLOWED'
  | 'RESERVATION_CONFLICT'
  | 'RESERVATION_ALREADY_CANCELLED'
  | 'RESERVATION_ALREADY_FINISHED'
  | 'INTERNAL_ERROR'
  | 'ENERGY_DATA_UNAVAILABLE'

/** RFC 9457 problem details returned by the backend for every error. */
export interface ProblemDetail {
  status: number
  title?: string
  detail?: string
  code?: ErrorCode
  errors?: Record<string, string>
}
