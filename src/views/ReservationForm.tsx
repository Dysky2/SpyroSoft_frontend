import {
  Alert,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Radio,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { DatePickerInput } from '@mantine/dates'
import { notifications } from '@mantine/notifications'
import { IconAlertTriangle, IconCheck, IconLeaf } from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { createReservation, getChargers } from '../api/endpoints'
import { errorMessage } from '../api/errorMessage'
import type { Charger, Reservation } from '../api/types'
import { EmptyState, ErrorState } from '../components/states'
import { formatDate, formatTime } from '../lib/format'
import {
  addHours,
  isPastStart,
  START_TIMES,
  toUtcInstant,
  ukToday,
  validateDraft,
  type BookingPreset,
  type DraftErrors,
} from '../lib/reservation'

const HOUR_OPTIONS = ['1', '2', '3', '4', '5', '6'].map((value) => ({ value, label: `${value} h` }))

export function ReservationForm({ preset = null }: { preset?: BookingPreset | null }) {
  const chargers = useQuery({ queryKey: ['chargers'], queryFn: getChargers, staleTime: Infinity })
  const queryClient = useQueryClient()

  const [chargerId, setChargerId] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>(preset?.date ?? null)
  const [time, setTime] = useState<string | null>(preset?.time ?? null)
  const [hours, setHours] = useState(String(preset?.hours ?? 1))
  const [showPresetHint, setShowPresetHint] = useState(preset !== null)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [now, setNow] = useState(() => new Date())

  const mutation = useMutation({
    mutationFn: createReservation,
    onSuccess: (reservation) => {
      notifications.show({
        color: 'green',
        icon: <IconCheck size={18} />,
        title: 'Reservation confirmed',
        message: describeReservation(reservation, chargers.data),
      })
      setTime(null)
      setShowPresetHint(false)
      queryClient.invalidateQueries({ queryKey: ['reservations'] })
      queryClient.invalidateQueries({ queryKey: ['bookedSlots'] })
    },
  })

  /** Any edit hides the old errors, so they never describe values that are no longer there. */
  function edited() {
    setErrors({})
    setNow(new Date())
    mutation.reset()
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const draftErrors = validateDraft({ chargerId, date, time, hours: Number(hours) })
    setErrors(draftErrors)
    if (Object.keys(draftErrors).length > 0 || !chargerId || !date || !time) {
      return
    }
    mutation.mutate({ chargerId: Number(chargerId), startTime: toUtcInstant(date, time), durationHours: Number(hours) })
  }

  const timeOptions = START_TIMES.map((value) => ({
    value,
    label: value,
    disabled: date !== null && isPastStart(date, value, now),
  }))
  const end = date && time ? addHours(toUtcInstant(date, time), Number(hours)) : null

  return (
    <Card withBorder padding="lg" component="form" onSubmit={submit} noValidate>
      <Title order={4}>Book a charger</Title>
      <Text size="sm" c="dimmed" mb="md">
        Times are in UK time.
      </Text>

      <Stack gap="md">
        {showPresetHint && (
          <Alert color="green" icon={<IconLeaf />} withCloseButton onClose={() => setShowPresetHint(false)}>
            Date, start time and charging time are set to the cleanest window. Choose a charger to book it.
          </Alert>
        )}
        {chargers.isPending && (
          <Center py="md">
            <Loader size="sm" />
          </Center>
        )}
        {chargers.isError && (
          <ErrorState title="Couldn't load the chargers" error={chargers.error} onRetry={() => chargers.refetch()} />
        )}
        {chargers.data?.length === 0 && <EmptyState>There are no chargers to book yet.</EmptyState>}
        {chargers.data && chargers.data.length > 0 && (
          <Radio.Group
            label="Charger"
            value={chargerId}
            onChange={(value) => {
              setChargerId(value)
              edited()
            }}
            error={errors.chargerId}
          >
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} mt="xs">
              {chargers.data.map((charger) => (
                <ChargerOption key={charger.id} charger={charger} />
              ))}
            </SimpleGrid>
          </Radio.Group>
        )}

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <DatePickerInput
            label="Date"
            placeholder="Pick a date"
            valueFormat="ddd, D MMM YYYY"
            minDate={ukToday(now)}
            value={date}
            onChange={(value) => {
              setDate(value)
              edited()
            }}
            error={errors.date}
          />
          <Select
            label="Start time"
            placeholder="Pick a time"
            data={timeOptions}
            value={time}
            onChange={(value) => {
              setTime(value)
              edited()
            }}
            error={errors.time}
            searchable
            maxDropdownHeight={240}
          />
        </SimpleGrid>

        <div>
          <Text size="sm" fw={500} mb={4} id="reservation-duration-label">
            Charging time
          </Text>
          <SegmentedControl
            data={HOUR_OPTIONS}
            value={hours}
            onChange={(value) => {
              setHours(value)
              edited()
            }}
            fullWidth
            aria-labelledby="reservation-duration-label"
          />
        </div>

        {end && (
          <Text size="sm">
            Ends at <b>{formatTime(end)}</b>, {formatDate(end)}
          </Text>
        )}

        {mutation.isError && (
          <Alert color="red" icon={<IconAlertTriangle />} title="Couldn't book this charger">
            {errorMessage(mutation.error)}
          </Alert>
        )}

        <Group justify="flex-end">
          <Button type="submit" loading={mutation.isPending}>
            Book charger
          </Button>
        </Group>
      </Stack>
    </Card>
  )
}

function ChargerOption({ charger }: { charger: Charger }) {
  return (
    <Radio.Card value={String(charger.id)} p="md" radius="md">
      <Group wrap="nowrap" align="flex-start">
        <Radio.Indicator />
        <div>
          <Text fw={600} lh={1.3}>
            {charger.name}
          </Text>
          <Text size="sm" c="dimmed">
            {charger.code} · {charger.location}
          </Text>
        </div>
      </Group>
    </Radio.Card>
  )
}

function describeReservation(reservation: Reservation, chargers: Charger[] | undefined): string {
  const charger = chargers?.find((c) => c.id === reservation.chargerId)
  const when = `${formatDate(reservation.startTime)}, ${formatTime(reservation.startTime)}–${formatTime(reservation.endTime)}`
  return charger ? `${charger.name}, ${when}` : when
}
