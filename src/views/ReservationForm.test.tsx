import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Charger, CreateReservationRequest } from '../api/types'
import { renderWithProviders } from '../test/render'
import { server } from '../test/server'
import { ReservationForm } from './ReservationForm'

const CHARGERS: Charger[] = [
  { id: 1, code: 'LDN-01', name: "King's Cross Rapid Hub", location: '1 Pancras Square, London' },
  { id: 2, code: 'MAN-01', name: 'MediaCity Charging Bay', location: 'MediaCityUK, Manchester' },
]

beforeEach(() => {
  // Only Date is faked, so timers, user events and requests still run normally.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
  server.use(http.get('/api/chargers', () => HttpResponse.json(CHARGERS)))
})

afterEach(() => {
  vi.useRealTimers()
})

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('radio', { name: /MediaCity Charging Bay/ }))
  await user.click(screen.getByRole('button', { name: 'Date' }))
  await user.click(await screen.findByRole('button', { name: '11 December 2026' }))
  await user.click(screen.getByLabelText('Start time', { selector: 'input' }))
  await user.click(await screen.findByRole('option', { name: '10:30' }))
  await user.click(screen.getByRole('radio', { name: '2 h' }))
}

describe('ReservationForm', () => {
  it('shows what is missing instead of sending an empty form', async () => {
    const user = userEvent.setup()
    renderWithProviders(<ReservationForm />)
    await screen.findByText("King's Cross Rapid Hub")

    await user.click(screen.getByRole('button', { name: 'Book charger' }))

    expect(screen.getByText('Choose a charger.')).toBeInTheDocument()
    expect(screen.getByText('Choose a date.')).toBeInTheDocument()
    expect(screen.getByText('Choose a start time.')).toBeInTheDocument()
  })

  it('sends the start in UTC and confirms the reservation', async () => {
    let sent: CreateReservationRequest | undefined
    server.use(
      http.post('/api/reservations', async ({ request }) => {
        sent = (await request.json()) as CreateReservationRequest
        return HttpResponse.json(
          {
            id: 'a1',
            chargerId: 2,
            startTime: '2026-12-11T10:30:00Z',
            endTime: '2026-12-11T12:30:00Z',
            status: 'ACTIVE',
            createdAt: '2026-12-10T12:00:00Z',
          },
          { status: 201 },
        )
      }),
    )
    const user = userEvent.setup()
    renderWithProviders(<ReservationForm />)

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Book charger' }))

    expect(await screen.findByText('Reservation confirmed')).toBeInTheDocument()
    expect(sent).toEqual({ chargerId: 2, startTime: '2026-12-11T10:30:00.000Z', durationHours: 2 })
  })

  it('opened from the charging window, books it after choosing only a charger', async () => {
    let sent: CreateReservationRequest | undefined
    server.use(
      http.post('/api/reservations', async ({ request }) => {
        sent = (await request.json()) as CreateReservationRequest
        return HttpResponse.json(
          {
            id: 'a2',
            chargerId: 1,
            startTime: '2026-12-11T01:30:00Z',
            endTime: '2026-12-11T05:30:00Z',
            status: 'ACTIVE',
            createdAt: '2026-12-10T12:00:00Z',
          },
          { status: 201 },
        )
      }),
    )
    const user = userEvent.setup()
    renderWithProviders(<ReservationForm preset={{ date: '2026-12-11', time: '01:30', hours: 4 }} />)

    expect(screen.getByText(/set to the cleanest window/)).toBeInTheDocument()
    await user.click(await screen.findByRole('radio', { name: /King's Cross Rapid Hub/ }))
    await user.click(screen.getByRole('button', { name: 'Book charger' }))

    await waitFor(() => expect(screen.queryByText(/set to the cleanest window/)).not.toBeInTheDocument())
    expect(sent).toEqual({ chargerId: 1, startTime: '2026-12-11T01:30:00.000Z', durationHours: 4 })
  })

  it('explains a 409 conflict in plain words', async () => {
    server.use(
      http.post('/api/reservations', () =>
        HttpResponse.json(
          { status: 409, code: 'RESERVATION_CONFLICT', detail: 'This charger is already booked at that time.' },
          { status: 409 },
        ),
      ),
    )
    const user = userEvent.setup()
    renderWithProviders(<ReservationForm />)

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Book charger' }))

    expect(await screen.findByText('This time slot is already booked. Please choose another time.')).toBeInTheDocument()
  })
})
