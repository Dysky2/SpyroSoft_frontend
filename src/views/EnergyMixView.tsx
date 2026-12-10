import { BarChart } from '@mantine/charts'
import {
  Alert,
  Badge,
  Box,
  Card,
  Center,
  Group,
  Loader,
  Progress,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { IconAlertTriangle, IconLeaf } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { getEnergyMix } from '../api/endpoints'
import { errorMessage } from '../api/errorMessage'
import type { DailyEnergyMix } from '../api/types'
import { formatDay, formatPercent } from '../lib/format'
import { CHART_SERIES, FUELS } from '../lib/fuels'

const DAY_NAMES = ['Today', 'Tomorrow', 'Day after tomorrow']

/** A full day has 48 half-hour intervals (46 or 50 on clock change days). */
const FULL_DAY_MIN_INTERVALS = 46

export function EnergyMixView() {
  const { data, isPending, isError, error } = useQuery({ queryKey: ['energyMix'], queryFn: getEnergyMix })

  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Energy mix</Title>
        <Text c="dimmed">
          Average share of each energy source in the British grid. Clean energy means wind, solar, biomass,
          nuclear and hydro.
        </Text>
      </div>

      {isPending && (
        <Center py="xl">
          <Loader />
        </Center>
      )}
      {isError && (
        <Alert color="red" icon={<IconAlertTriangle />} title="Couldn't load the energy mix">
          {errorMessage(error)}
        </Alert>
      )}
      {data && <EnergyMixContent days={data} />}
    </Stack>
  )
}

function EnergyMixContent({ days }: { days: DailyEnergyMix[] }) {
  const cleanest = cleanestDay(days)
  const dayName = (index: number, day: DailyEnergyMix) => DAY_NAMES[index] ?? formatDay(day.date)

  const chartData = days.map((day, index) => ({
    day: dayName(index, day),
    ...day.sources,
    otherFossil: (day.sources.coal ?? 0) + (day.sources.imports ?? 0) + (day.sources.other ?? 0),
  }))

  return (
    <>
      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        {days.map((day, index) => (
          <DayCard key={day.date} day={day} name={dayName(index, day)} isCleanest={day.date === cleanest?.date} />
        ))}
      </SimpleGrid>

      <Card withBorder padding="lg">
        <Title order={4}>Energy sources by day</Title>
        <Text size="sm" c="dimmed" mb="md">
          Share of the grid, in percent. Hover a bar for exact values.
        </Text>
        <BarChart
          h={280}
          data={chartData}
          dataKey="day"
          type="stacked"
          unit="%"
          maxBarWidth={64}
          withLegend
          legendProps={{ verticalAlign: 'bottom', height: 56 }}
          gridAxis="y"
          valueFormatter={(value) => value.toFixed(1)}
          barProps={{ stroke: 'var(--mantine-color-body)', strokeWidth: 2 }}
          series={CHART_SERIES}
        />

        <Table.ScrollContainer minWidth={420} mt="lg">
          <Table striped verticalSpacing={6} fz="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Source</Table.Th>
                {days.map((day, index) => (
                  <Table.Th key={day.date} ta="right">
                    {dayName(index, day)}
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {FUELS.map((fuel) => (
                <Table.Tr key={fuel.fuel}>
                  <Table.Td>
                    <Group gap="xs" wrap="nowrap">
                      <Box w={10} h={10} style={{ borderRadius: 2, background: fuel.color }} />
                      {fuel.label}
                      {fuel.clean && <IconLeaf size={14} color="var(--mantine-color-green-6)" aria-label="clean" />}
                    </Group>
                  </Table.Td>
                  {days.map((day) => (
                    <Table.Td key={day.date} ta="right">
                      {day.sources[fuel.fuel] === undefined ? '–' : formatPercent(day.sources[fuel.fuel]!)}
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Card>
    </>
  )
}

function DayCard({ day, name, isCleanest }: { day: DailyEnergyMix; name: string; isCleanest: boolean }) {
  const isPartial = day.intervalCount > 0 && day.intervalCount < FULL_DAY_MIN_INTERVALS

  return (
    <Card
      withBorder
      padding="lg"
      style={isCleanest ? { borderColor: 'var(--mantine-color-green-6)', borderWidth: 2 } : undefined}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap" mb="md">
        <div>
          <Text fw={600}>{name}</Text>
          <Text size="sm" c="dimmed">
            {formatDay(day.date)}
          </Text>
        </div>
        {isCleanest && (
          <Badge color="green" variant="light" leftSection={<IconLeaf size={14} />}>
            Cleanest
          </Badge>
        )}
      </Group>

      {day.cleanEnergyPercent === null ? (
        <Text c="dimmed" py="md">
          No forecast for this day yet.
        </Text>
      ) : (
        <>
          <Text fz={40} fw={700} lh={1}>
            {formatPercent(day.cleanEnergyPercent)}
          </Text>
          <Text size="sm" c="dimmed" mb="sm">
            clean energy
          </Text>
          <Progress value={day.cleanEnergyPercent} color="green" size="sm" aria-hidden />
        </>
      )}

      {isPartial && (
        <Text size="xs" c="dimmed" mt="sm">
          Partial forecast: covers {day.intervalCount / 2} h of this day.
        </Text>
      )}
    </Card>
  )
}

function cleanestDay(days: DailyEnergyMix[]): DailyEnergyMix | undefined {
  let best: DailyEnergyMix | undefined
  for (const day of days) {
    if (day.cleanEnergyPercent !== null && (best === undefined || day.cleanEnergyPercent > (best.cleanEnergyPercent ?? 0))) {
      best = day
    }
  }
  return best
}
