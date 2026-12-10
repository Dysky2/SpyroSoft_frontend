import type { Fuel } from '../api/types'

export interface FuelInfo {
  fuel: Fuel
  label: string
  color: string
  clean: boolean
}

/** All nine fuels from the API, for tables. Colours are CSS variables from styles.css. */
export const FUELS: FuelInfo[] = [
  { fuel: 'wind', label: 'Wind', color: 'var(--fuel-wind)', clean: true },
  { fuel: 'solar', label: 'Solar', color: 'var(--fuel-solar)', clean: true },
  { fuel: 'biomass', label: 'Biomass', color: 'var(--fuel-biomass)', clean: true },
  { fuel: 'nuclear', label: 'Nuclear', color: 'var(--fuel-nuclear)', clean: true },
  { fuel: 'hydro', label: 'Hydro', color: 'var(--fuel-hydro)', clean: true },
  { fuel: 'gas', label: 'Gas', color: 'var(--fuel-gas)', clean: false },
  { fuel: 'coal', label: 'Coal', color: 'var(--fuel-other)', clean: false },
  { fuel: 'imports', label: 'Imports', color: 'var(--fuel-other)', clean: false },
  { fuel: 'other', label: 'Other', color: 'var(--fuel-other)', clean: false },
]

/**
 * Series for stacked charts. Coal, imports and other are folded into one grey "Other" series:
 * nine distinct colours cannot all be told apart, and these three are small and not clean anyway.
 */
export const CHART_SERIES = [
  ...FUELS.filter((f) => f.clean || f.fuel === 'gas').map((f) => ({ name: f.fuel, label: f.label, color: f.color })),
  { name: 'otherFossil', label: 'Coal, imports & other', color: 'var(--fuel-other)' },
]
