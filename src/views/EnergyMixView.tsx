import { Text, Title } from '@mantine/core'

export function EnergyMixView() {
  return (
    <>
      <Title order={2} mb="xs">
        Energy mix
      </Title>
      <Text c="dimmed">Average energy mix for today, tomorrow and the day after tomorrow.</Text>
    </>
  )
}
