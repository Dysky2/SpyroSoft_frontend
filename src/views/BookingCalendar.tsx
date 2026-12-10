import FullCalendar from '@fullcalendar/react'
import classicThemePlugin from '@fullcalendar/react/themes/classic'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import '@fullcalendar/react/themes/classic/palette.css'
import { Box, Card, Group, Loader, Select, Text, Title, useComputedColorScheme } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getBookedSlots, getChargers } from '../api/endpoints'
import { ErrorState } from '../components/states'
import { UK_TIME_ZONE } from '../lib/format'

const MINE_COLOR = 'var(--mantine-color-green-7)'
const BOOKED_COLOR = 'var(--mantine-color-gray-6)'
const TIME_FORMAT = { hour: '2-digit', minute: '2-digit', hour12: false } as const

interface VisibleRange {
  from: string
  to: string
}

export function BookingCalendar() {
  const chargers = useQuery({ queryKey: ['chargers'], queryFn: getChargers, staleTime: Infinity })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [range, setRange] = useState<VisibleRange | null>(null)
  const colorScheme = useComputedColorScheme('light')
  const isPhone = useMediaQuery('(max-width: 48em)')

  const chargerId = selectedId ?? (chargers.data?.[0] ? String(chargers.data[0].id) : null)

  const slots = useQuery({
    queryKey: ['bookedSlots', chargerId, range?.from, range?.to],
    queryFn: () => getBookedSlots(Number(chargerId), range!.from, range!.to),
    enabled: chargerId !== null && range !== null,
    placeholderData: keepPreviousData,
  })

  const events = (slots.data ?? []).map((slot) => ({
    title: slot.mine ? 'Your reservation' : 'Booked',
    start: slot.startTime,
    end: slot.endTime,
    color: slot.mine ? MINE_COLOR : BOOKED_COLOR,
  }))

  return (
    <Card withBorder padding="lg">
      <Group justify="space-between" align="flex-end" mb="md" gap="sm">
        <div>
          <Title order={4}>Booking calendar</Title>
          <Text size="sm" c="dimmed">
            Booked slots of one charger, in UK time.
          </Text>
        </div>
        <Select
          aria-label="Charger"
          data={(chargers.data ?? []).map((c) => ({ value: String(c.id), label: `${c.name} (${c.code})` }))}
          value={chargerId}
          onChange={setSelectedId}
          allowDeselect={false}
          w={{ base: '100%', sm: 300 }}
        />
      </Group>

      <Group gap="md" mb="sm">
        <Legend color={MINE_COLOR} label="Your reservation" />
        <Legend color={BOOKED_COLOR} label="Booked by someone else" />
        {slots.isFetching && <Loader size="xs" />}
      </Group>

      {(chargers.isError || slots.isError) && (
        <Box mb="sm">
          <ErrorState
            title="Couldn't load booked slots"
            error={chargers.error ?? slots.error}
            onRetry={() => (chargers.isError ? chargers.refetch() : slots.refetch())}
          />
        </Box>
      )}

      {/* Remounted when the layout changes, because FullCalendar reads the initial view only once. */}
      <FullCalendar
        key={isPhone ? 'phone' : 'desktop'}
        plugins={[timeGridPlugin, classicThemePlugin]}
        initialView={isPhone ? 'timeGridThreeDay' : 'timeGridWeek'}
        views={{ timeGridThreeDay: { type: 'timeGrid', duration: { days: 3 } } }}
        timeZone={UK_TIME_ZONE}
        colorScheme={colorScheme}
        headerToolbar={{ start: 'prev,next today', center: 'title', end: '' }}
        firstDay={1}
        allDaySlot={false}
        nowIndicator
        height={560}
        scrollTime="07:00:00"
        slotHeaderFormat={TIME_FORMAT}
        eventTimeFormat={TIME_FORMAT}
        events={events}
        datesSet={(info) => setRange({ from: info.start.toISOString(), to: info.end.toISOString() })}
      />
    </Card>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <Group gap={6} wrap="nowrap">
      <Box w={12} h={12} style={{ borderRadius: 3, background: color }} />
      <Text size="sm">{label}</Text>
    </Group>
  )
}
