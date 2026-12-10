import { Stack, Text, Title } from '@mantine/core'
import { BookingCalendar } from './BookingCalendar'
import { MyReservations } from './MyReservations'
import { ReservationForm } from './ReservationForm'

export function ReservationsView() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Reservations</Title>
        <Text c="dimmed">Book a charger, see your reservations and the calendar of booked slots.</Text>
      </div>
      <ReservationForm />
      <MyReservations />
      <BookingCalendar />
    </Stack>
  )
}
