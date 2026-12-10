import { request } from './http'
import type {
  BookedSlot,
  Charger,
  ChargingWindow,
  CreateReservationRequest,
  DailyEnergyMix,
  Reservation,
} from './types'

export function getEnergyMix(): Promise<DailyEnergyMix[]> {
  return request('/energy/mix')
}

export function getChargingWindow(hours: number): Promise<ChargingWindow> {
  return request(`/energy/charging-window?hours=${hours}`)
}

export function getChargers(): Promise<Charger[]> {
  return request('/chargers')
}

export function getBookedSlots(chargerId: number, from: string, to: string): Promise<BookedSlot[]> {
  const params = new URLSearchParams({ from, to })
  return request(`/chargers/${chargerId}/reservations?${params}`)
}

export function getMyReservations(): Promise<Reservation[]> {
  return request('/reservations')
}

export function createReservation(body: CreateReservationRequest): Promise<Reservation> {
  return request('/reservations', { method: 'POST', body: JSON.stringify(body) })
}

export function cancelReservation(id: string): Promise<void> {
  return request(`/reservations/${id}`, { method: 'DELETE' })
}
