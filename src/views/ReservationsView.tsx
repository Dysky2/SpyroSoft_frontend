import { Stack, Text, Title } from '@mantine/core'
import type { BookingPreset } from '../lib/reservation'
import { BookingCalendar } from './BookingCalendar'
import { MyReservations } from './MyReservations'
import { ReservationForm } from './ReservationForm'

export function ReservationsView({ bookingPreset }: { bookingPreset: BookingPreset | null }) {
  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Reservations</Title>
        <Text c="dimmed">Book a charger, see your reservations and the calendar of booked slots.</Text>
      </div>
      <ReservationForm preset={bookingPreset} />
      <MyReservations />
      <BookingCalendar />
    </Stack>
  )
}
