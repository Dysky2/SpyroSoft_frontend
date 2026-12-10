import { Alert, Card, Center, Group, Loader, Progress, SegmentedControl, Stack, Text, Title } from '@mantine/core'
import { IconAlertTriangle, IconArrowRight } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getChargingWindow } from '../api/endpoints'
import { errorMessage } from '../api/errorMessage'
import type { ChargingWindow } from '../api/types'
import { formatDate, formatPercent, formatTime } from '../lib/format'

const HOUR_OPTIONS = ['1', '2', '3', '4', '5', '6'].map((value) => ({ value, label: `${value} h` }))
const DEFAULT_HOURS = '3'

export function ChargingWindowView() {
  const [hours, setHours] = useState(DEFAULT_HOURS)
  const { data, isPending, isFetching, isError, error } = useQuery({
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
        <Center py="xl">
          <Loader />
        </Center>
      )}
      {isError && (
        <Alert color="red" icon={<IconAlertTriangle />} title="Couldn't find a charging window">
          {errorMessage(error)}
        </Alert>
      )}
      {data && !isError && <WindowResult window={data} hours={Number(hours)} loading={isFetching} />}
    </Stack>
  )
}

function WindowResult({ window, hours, loading }: { window: ChargingWindow; hours: number; loading: boolean }) {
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

      <Text size="xs" c="dimmed" mt="md">
        Times are in UK time.
      </Text>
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
