import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../test/server'
import { ApiError } from './ApiError'
import { getChargers } from './endpoints'
import { errorMessage } from './errorMessage'

describe('request', () => {
  it('turns problem details into an ApiError with the backend code', async () => {
    server.use(
      http.get('/api/chargers', () =>
        HttpResponse.json({ status: 404, code: 'CHARGER_NOT_FOUND', detail: 'Charger 9 does not exist.' }, { status: 404 }),
      ),
    )

    await expect(getChargers()).rejects.toMatchObject({ status: 404, code: 'CHARGER_NOT_FOUND' })
  })

  it('reports a network error when the server cannot be reached', async () => {
    server.use(http.get('/api/chargers', () => HttpResponse.error()))

    await expect(getChargers()).rejects.toMatchObject({ code: 'NETWORK_ERROR' })
  })
})

describe('errorMessage', () => {
  it('chooses the message by error code, not by the backend text', () => {
    const error = new ApiError(409, 'RESERVATION_CONFLICT', 'This charger is already booked at that time.')
    expect(errorMessage(error)).toBe('This time slot is already booked. Please choose another time.')
  })

  it("shows the backend's detail for validation errors", () => {
    const error = new ApiError(400, 'VALIDATION_FAILED', 'Charging time must be between 1 and 6 hours.')
    expect(errorMessage(error)).toBe('Charging time must be between 1 and 6 hours.')
  })

  it('falls back to a generic message for unknown errors', () => {
    expect(errorMessage(new Error('boom'))).toBe('Something went wrong on our side. Please try again later.')
  })
})
