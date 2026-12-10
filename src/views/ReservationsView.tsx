import { Text, Title } from '@mantine/core'

export function ReservationsView() {
  return (
    <>
      <Title order={2} mb="xs">
        Reservations
      </Title>
      <Text c="dimmed">Book a charger, see your reservations and the calendar of booked slots.</Text>
    </>
  )
}
