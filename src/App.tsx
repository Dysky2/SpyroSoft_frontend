import {
  ActionIcon,
  AppShell,
  Container,
  Group,
  Tabs,
  Text,
  ThemeIcon,
  Title,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import { IconBolt, IconCalendarEvent, IconChartPie, IconClockBolt, IconMoon, IconSun } from '@tabler/icons-react'
import { useState } from 'react'
import type { BookingPreset } from './lib/reservation'
import { ChargingWindowView } from './views/ChargingWindowView'
import { EnergyMixView } from './views/EnergyMixView'
import { ReservationsView } from './views/ReservationsView'

const TABS = ['mix', 'window', 'reservations'] as const
type Tab = (typeof TABS)[number]

/** The active tab is kept in the URL hash, so a refresh or a shared link opens the same section. */
function tabFromHash(): Tab {
  const hash = window.location.hash.slice(1)
  return (TABS as readonly string[]).includes(hash) ? (hash as Tab) : 'mix'
}

function App() {
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [bookingPreset, setBookingPreset] = useState<BookingPreset | null>(null)

  function showTab(value: Tab) {
    setTab(value)
    window.history.replaceState(null, '', `#${value}`)
  }

  function changeTab(value: string | null) {
    if (value && (TABS as readonly string[]).includes(value)) {
      setBookingPreset(null)
      showTab(value as Tab)
    }
  }

  function bookWindow(preset: BookingPreset) {
    setBookingPreset(preset)
    showTab('reservations')
  }

  return (
    <AppShell header={{ height: 64 }} padding="md">
      <AppShell.Header>
        <Container size="lg" h="100%">
          <Group h="100%" justify="space-between" wrap="nowrap">
            <Group gap="sm" wrap="nowrap">
              <ThemeIcon size="lg" radius="md">
                <IconBolt size={22} />
              </ThemeIcon>
              <div>
                <Title order={3} lh={1.1}>
                  EV Charge Planner
                </Title>
                <Text size="xs" c="dimmed" visibleFrom="xs">
                  Charge when the British grid is the cleanest
                </Text>
              </div>
            </Group>
            <ColorSchemeToggle />
          </Group>
        </Container>
      </AppShell.Header>

      <AppShell.Main bg="var(--app-bg)">
        <Container size="lg" px={0}>
          <Tabs value={tab} onChange={changeTab} keepMounted={false}>
            <Tabs.List grow mb="lg">
              <Tabs.Tab value="mix" leftSection={<IconChartPie size={18} />}>
                Energy mix
              </Tabs.Tab>
              <Tabs.Tab value="window" leftSection={<IconClockBolt size={18} />}>
                Charging window
              </Tabs.Tab>
              <Tabs.Tab value="reservations" leftSection={<IconCalendarEvent size={18} />}>
                Reservations
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="mix">
              <EnergyMixView />
            </Tabs.Panel>
            <Tabs.Panel value="window">
              <ChargingWindowView onBook={bookWindow} />
            </Tabs.Panel>
            <Tabs.Panel value="reservations">
              <ReservationsView bookingPreset={bookingPreset} />
            </Tabs.Panel>
          </Tabs>
        </Container>
      </AppShell.Main>
    </AppShell>
  )
}

/** Starts from the system setting; Mantine remembers a manual choice in localStorage. */
function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme()
  const computed = useComputedColorScheme('light')
  const next = computed === 'dark' ? 'light' : 'dark'

  return (
    <ActionIcon
      variant="default"
      size="lg"
      radius="md"
      onClick={() => setColorScheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      {computed === 'dark' ? <IconSun size={20} /> : <IconMoon size={20} />}
    </ActionIcon>
  )
}

export default App
