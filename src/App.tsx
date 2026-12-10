import { Container, Text, Title } from '@mantine/core'

function App() {
  return (
    <Container size="lg" py="xl">
      <Title order={1}>EV Charge Planner</Title>
      <Text c="dimmed">Charge your electric car when the British grid is the cleanest.</Text>
    </Container>
  )
}

export default App
