import { Text, Title } from '@mantine/core'

export function ChargingWindowView() {
  return (
    <>
      <Title order={2} mb="xs">
        Best charging window
      </Title>
      <Text c="dimmed">Find the time in the next 48 hours when the grid has the most clean energy.</Text>
    </>
  )
}
