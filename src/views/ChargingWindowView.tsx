import { Button, Card, Group, Loader, Progress, SegmentedControl, Skeleton, Stack, Text, Title } from '@mantine/core'
import { IconArrowRight, IconCalendarPlus } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getChargingWindow } from '../api/endpoints'
import type { ChargingWindow } from '../api/types'
import { ErrorState } from '../components/states'
import { formatDate, formatPercent, formatTime } from '../lib/format'
import { toUkDateTime, type BookingPreset } from '../lib/reservation'

const HOUR_OPTIONS = ['1', '2', '3', '4', '5', '6'].map((value) => ({ value, label: `${value} h` }))
const DEFAULT_HOURS = '3'

export function ChargingWindowView({ onBook }: { onBook: (preset: BookingPreset) => void }) {
  const [hours, setHours] = useState(DEFAULT_HOURS)
  const { data, isPending, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['chargingWindow', hours],
    queryFn: () => getChargingWindow(Number(hours)),
    // Keeps the last result on screen while another duration loads, so the card doesn't flicker.
    placeholderData: keepPreviousData,
  })

  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Best charging window</Title>
        <Text c="dimmed">Find the time in the next 48 hours when the grid has the most clean energy.</Text>
      </div>

      <Card withBorder padding="lg">
        <Text fw={600} mb="xs" id="charging-time-label">
          How long do you need to charge?
        </Text>
        <SegmentedControl
          data={HOUR_OPTIONS}
          value={hours}
          onChange={setHours}
          fullWidth
          aria-labelledby="charging-time-label"
        />
      </Card>

      {isPending && (
        <Card withBorder padding="lg">
          <Skeleton h={16} w="35%" mb="md" />
          <Skeleton h={56} w="70%" mb="lg" />
          <Skeleton h={40} w="30%" mb="sm" />
          <Skeleton h={8} />
        </Card>
      )}
      {isError && <ErrorState title="Couldn't find a charging window" error={error} onRetry={() => refetch()} />}
      {data && !isError && (
        <WindowResult
          window={data}
          hours={Number(hours)}
          loading={isFetching}
          onBook={() => onBook({ ...toUkDateTime(data.start), hours: Number(hours) })}
        />
      )}
    </Stack>
  )
}

interface WindowResultProps {
  window: ChargingWindow
  hours: number
  loading: boolean
  onBook: () => void
}

function WindowResult({ window, hours, loading, onBook }: WindowResultProps) {
  return (
    <Card withBorder padding="lg" style={{ borderColor: 'var(--mantine-color-green-6)', borderWidth: 2 }}>
      <Group justify="space-between" align="flex-start" wrap="nowrap" mb="md">
        <Text fw={600}>Cleanest {hours} h to charge</Text>
        {loading && <Loader size="xs" />}
      </Group>

      <Group gap="lg" align="center" mb="lg">
        <TimePoint label="Start" instant={window.start} />
        <IconArrowRight size={24} color="var(--mantine-color-dimmed)" aria-hidden />
        <TimePoint label="End" instant={window.end} />
      </Group>

      <Text fz={40} fw={700} lh={1}>
        {formatPercent(window.cleanEnergyPercent)}
      </Text>
      <Text size="sm" c="dimmed" mb="sm">
        average clean energy in this window
      </Text>
      <Progress value={window.cleanEnergyPercent} color="green" size="sm" aria-hidden />

      <Group justify="space-between" align="center" mt="md" gap="sm">
        <Text size="xs" c="dimmed">
          Times are in UK time.
        </Text>
        <Button leftSection={<IconCalendarPlus size={18} />} onClick={onBook} disabled={loading}>
          Book this window
        </Button>
      </Group>
    </Card>
  )
}

function TimePoint({ label, instant }: { label: string; instant: string }) {
  return (
    <div>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text fz={28} fw={700} lh={1.2}>
        {formatTime(instant)}
      </Text>
      <Text size="sm">{formatDate(instant)}</Text>
    </div>
  )
}
