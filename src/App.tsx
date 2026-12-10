import { AppShell, Container, Group, Tabs, Text, ThemeIcon, Title } from '@mantine/core'
import { IconBolt, IconCalendarEvent, IconChartPie, IconClockBolt } from '@tabler/icons-react'
import { useState } from 'react'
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

  function changeTab(value: string | null) {
    if (value && (TABS as readonly string[]).includes(value)) {
      setTab(value as Tab)
      window.history.replaceState(null, '', `#${value}`)
    }
  }

  return (
    <AppShell header={{ height: 64 }} padding="md">
      <AppShell.Header>
        <Container size="lg" h="100%">
          <Group h="100%" gap="sm" wrap="nowrap">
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
              <ChargingWindowView />
            </Tabs.Panel>
            <Tabs.Panel value="reservations">
              <ReservationsView />
            </Tabs.Panel>
          </Tabs>
        </Container>
      </AppShell.Main>
    </AppShell>
  )
}

export default App
