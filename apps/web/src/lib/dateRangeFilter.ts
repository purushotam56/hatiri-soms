export type FilterMode = 'fixed' | 'rolling'

export type DateRangePreset =
  | 'today'
  | 'yesterday'
  | 'last_7_days'
  | 'last_30_days'
  | 'last_90_days'
  | 'last_365_days'
  | 'this_month'
  | 'last_month'
  | 'all_time'
  | 'custom'

export type DateRangeFilter = {
  mode: FilterMode
  preset: DateRangePreset
  startDate: string | null
  endDate: string | null
}

export type CalendarDay = {
  value: string
  label: number
  outsideMonth: boolean
}

export const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export const FILTER_PRESETS: Array<{ key: DateRangePreset; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last_7_days', label: 'Last 7 days' },
  { key: 'last_30_days', label: 'Last 30 days' },
  { key: 'last_90_days', label: 'Last 90 days' },
  { key: 'last_365_days', label: 'Last 365 days' },
  { key: 'this_month', label: 'This month' },
  { key: 'last_month', label: 'Last month' },
  { key: 'all_time', label: 'All time' },
]

const presetLabels = Object.fromEntries(FILTER_PRESETS.map((preset) => [preset.key, preset.label])) as Record<
  DateRangePreset,
  string
>

export const formatMonthLabel = (value: Date) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(value)

export const formatFilterDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))

export const toInputDate = (value: Date) => {
  const localValue = new Date(value)
  localValue.setMinutes(localValue.getMinutes() - localValue.getTimezoneOffset())
  return localValue.toISOString().slice(0, 10)
}

export const startOfDay = (value = new Date()) => {
  const next = new Date(value)
  next.setHours(0, 0, 0, 0)
  return next
}

export const addDays = (value: Date, amount: number) => {
  const next = new Date(value)
  next.setDate(next.getDate() + amount)
  return next
}

export const startOfMonth = (value: Date) => new Date(value.getFullYear(), value.getMonth(), 1)

export const endOfMonth = (value: Date) => new Date(value.getFullYear(), value.getMonth() + 1, 0)

export const shiftMonth = (value: Date, amount: number) => new Date(value.getFullYear(), value.getMonth() + amount, 1)

export const getPresetRange = (preset: DateRangePreset) => {
  const today = startOfDay()

  switch (preset) {
    case 'today': {
      const current = toInputDate(today)
      return { startDate: current, endDate: current }
    }
    case 'yesterday': {
      const current = toInputDate(addDays(today, -1))
      return { startDate: current, endDate: current }
    }
    case 'last_7_days':
      return { startDate: toInputDate(addDays(today, -6)), endDate: toInputDate(today) }
    case 'last_30_days':
      return { startDate: toInputDate(addDays(today, -29)), endDate: toInputDate(today) }
    case 'last_90_days':
      return { startDate: toInputDate(addDays(today, -89)), endDate: toInputDate(today) }
    case 'last_365_days':
      return { startDate: toInputDate(addDays(today, -364)), endDate: toInputDate(today) }
    case 'this_month':
      return { startDate: toInputDate(startOfMonth(today)), endDate: toInputDate(today) }
    case 'last_month': {
      const previousMonth = shiftMonth(today, -1)
      return {
        startDate: toInputDate(startOfMonth(previousMonth)),
        endDate: toInputDate(endOfMonth(previousMonth)),
      }
    }
    case 'all_time':
      return { startDate: null, endDate: null }
    default:
      return { startDate: null, endDate: null }
  }
}

export const DEFAULT_DATE_RANGE_FILTER: DateRangeFilter = {
  mode: 'fixed',
  preset: 'today',
  ...getPresetRange('today'),
}

export const resolveFilterRange = (filter: DateRangeFilter) => {
  if (filter.preset === 'all_time') {
    return { startDate: null, endDate: null }
  }

  if (filter.mode === 'rolling' && filter.preset !== 'custom') {
    return getPresetRange(filter.preset)
  }

  return {
    startDate: filter.startDate,
    endDate: filter.endDate,
  }
}

export const createFilterFromPreset = (preset: DateRangePreset, mode: FilterMode): DateRangeFilter => ({
  mode,
  preset,
  ...getPresetRange(preset),
})

export const normalizeRange = (startDate: string | null, endDate: string | null) => {
  if (!startDate || !endDate) {
    return { startDate, endDate }
  }

  if (startDate <= endDate) {
    return { startDate, endDate }
  }

  return { startDate: endDate, endDate: startDate }
}

export const buildCalendarDays = (month: Date) => {
  const firstDay = startOfMonth(month)
  const gridStart = addDays(firstDay, -firstDay.getDay())

  return Array.from({ length: 42 }, (_, index) => {
    const current = addDays(gridStart, index)

    return {
      value: toInputDate(current),
      label: current.getDate(),
      outsideMonth: current.getMonth() !== month.getMonth(),
    } as CalendarDay
  })
}

export const getFilterSummary = (filter: DateRangeFilter) => {
  if (filter.mode === 'rolling' && filter.preset !== 'custom') {
    return presetLabels[filter.preset]
  }

  const { startDate, endDate } = resolveFilterRange(filter)

  if (!startDate || !endDate) {
    return 'All time'
  }

  if (startDate === endDate) {
    return formatFilterDate(startDate)
  }

  return `${formatFilterDate(startDate)} - ${formatFilterDate(endDate)}`
}