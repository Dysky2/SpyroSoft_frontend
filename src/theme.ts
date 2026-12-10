import { Card, createTheme } from '@mantine/core'

const fontFamily = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

/**
 * One accent colour (green, as in clean energy), everything else neutral.
 * Visual weight comes from spacing and typography, not from extra colours.
 */
export const theme = createTheme({
  primaryColor: 'green',
  primaryShade: { light: 7, dark: 6 },
  defaultRadius: 'md',
  fontFamily,
  headings: { fontFamily, fontWeight: '700' },
  components: {
    Card: Card.extend({
      defaultProps: { shadow: 'xs', radius: 'lg' },
    }),
  },
})
