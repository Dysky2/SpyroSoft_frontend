import {
  Badge,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Modal,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconCalendarDown, IconCheck } from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { cancelReservation, getChargers, getMyReservations } from '../api/endpoints'
import { errorMessage } from '../api/errorMessage'
import type { Charger, Reservation } from '../api/types'
import { EmptyState, ErrorState } from '../components/states'
import { formatRange } from '../lib/format'
import { reservationToIcs } from '../lib/ics'
import { splitReservations } from '../lib/reservation'

type ListTab = 'upcoming' | 'history'

export function MyReservations() {
  const reservations = useQuery({ queryKey: ['reservations'], queryFn: getMyReservations })
  const chargers = useQuery({ queryKey: ['chargers'], queryFn: getChargers, staleTime: Infinity })
  const queryClient = useQueryClient()

  const [tab, setTab] = useState<ListTab>('upcoming')
  const [toCancel, setToCancel] = useState<Reservation | null>(null)

  const cancel = useMutation({
    mutationFn: (reservation: Reservation) => cancelReservation(reservation.id),
    onSuccess: () => {
      notifications.show({ color: 'green', icon: <IconCheck size={18} />, message: 'Reservation cancelled.' })
    },
    onError: (error) => {
      notifications.show({ color: 'red', title: "Couldn't cancel the reservation", message: errorMessage(error) })
    },
    // Refreshes in both cases: after an error (e.g. it has just finished) the list is out of date too.
    onSettled: () => {
      setToCancel(null)
      queryClient.invalidateQueries({ queryKey: ['reservations'] })
      queryClient.invalidateQueries({ queryKey: ['bookedSlots'] })
    },
  })

  const chargerById = (id: number) => chargers.data?.find((c) => c.id === id)
  const chargerName = (id: number) => chargerById(id)?.name ?? `Charger #${id}`
  // "Now" is the moment the list was loaded, so the split doesn't change between renders.
  const loadedAt = new Date(reservations.dataUpdatedAt)
  const split = reservations.data ? splitReservations(reservations.data, loadedAt) : null
  const shown = split ? split[tab] : []

  return (
    <Card withBorder padding="lg">
      <Group justify="space-between" mb="md" gap="sm">
        <Title order={4}>My reservations</Title>
        {split && (
          <SegmentedControl
            size="xs"
            value={tab}
            onChange={(value) => setTab(value as ListTab)}
            data={[
              { value: 'upcoming', label: `Upcoming (${split.upcoming.length})` },
              { value: 'history', label: `History (${split.history.length})` },
            ]}
          />
        )}
      </Group>

      {reservations.isPending && (
        <Center py="md">
          <Loader size="sm" />
        </Center>
      )}
      {reservations.isError && (
        <ErrorState
          title="Couldn't load your reservations"
          error={reservations.error}
          onRetry={() => reservations.refetch()}
        />
      )}
      {split && shown.length === 0 && (
        <EmptyState>
          {tab === 'upcoming'
            ? 'You have no upcoming reservations. Book a charger above.'
            : 'No past or cancelled reservations yet.'}
        </EmptyState>
      )}

      <Stack gap="sm">
        {shown.map((reservation) => (
          <ReservationRow
            key={reservation.id}
            reservation={reservation}
            chargerName={chargerName(reservation.chargerId)}
            now={loadedAt}
            onCancel={tab === 'upcoming' ? () => setToCancel(reservation) : undefined}
            onAddToCalendar={
              tab === 'upcoming' ? () => downloadIcs(reservation, chargerById(reservation.chargerId)) : undefined
            }
          />
        ))}
      </Stack>

      <Modal
        opened={toCancel !== null}
        onClose={() => setToCancel(null)}
        title="Cancel this reservation?"
        centered
      >
        {toCancel && (
          <Text mb="lg">
            {chargerName(toCancel.chargerId)}, {formatRange(toCancel.startTime, toCancel.endTime)}. The slot becomes
            free for other drivers.
          </Text>
        )}
        <Group justify="flex-end">
          <Button variant="default" onClick={() => setToCancel(null)}>
            Keep it
          </Button>
          <Button color="red" loading={cancel.isPending} onClick={() => toCancel && cancel.mutate(toCancel)}>
            Cancel reservation
          </Button>
        </Group>
      </Modal>
    </Card>
  )
}

interface ReservationRowProps {
  reservation: Reservation
  chargerName: string
  now: Date
  onCancel?: () => void
  onAddToCalendar?: () => void
}

function ReservationRow({ reservation, chargerName, now, onCancel, onAddToCalendar }: ReservationRowProps) {
  return (
    <Paper withBorder p="md" radius="md">
      <Group justify="space-between" wrap="wrap" gap="sm">
        <div>
          <Group gap="xs">
            <Text fw={600}>{chargerName}</Text>
            <StatusBadge reservation={reservation} now={now} />
          </Group>
          <Text size="sm" c="dimmed">
            {formatRange(reservation.startTime, reservation.endTime)} · {durationHours(reservation)} h
          </Text>
        </div>
        <Group gap="xs">
          {onAddToCalendar && (
            <Button variant="default" size="xs" leftSection={<IconCalendarDown size={16} />} onClick={onAddToCalendar}>
              Add to calendar
            </Button>
          )}
          {onCancel && (
            <Button variant="light" color="red" size="xs" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </Group>
      </Group>
    </Paper>
  )
}

function downloadIcs(reservation: Reservation, charger: Charger | undefined) {
  const blob = new Blob([reservationToIcs(reservation, charger)], { type: 'text/calendar' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `ev-charging-${reservation.startTime.slice(0, 10)}.ics`
  link.click()
  URL.revokeObjectURL(url)
}

function StatusBadge({ reservation, now }: { reservation: Reservation; now: Date }) {
  if (reservation.status === 'CANCELLED') {
    return (
      <Badge color="gray" variant="light">
        Cancelled
      </Badge>
    )
  }
  if (new Date(reservation.endTime) <= now) {
    return (
      <Badge color="gray" variant="outline">
        Finished
      </Badge>
    )
  }
  if (new Date(reservation.startTime) <= now) {
    return (
      <Badge color="green" variant="light">
        In progress
      </Badge>
    )
  }
  return null
}

function durationHours(reservation: Reservation): number {
  return (new Date(reservation.endTime).getTime() - new Date(reservation.startTime).getTime()) / 3_600_000
}
