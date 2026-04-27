import { useMemo, useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'

import {
  buildCalendarDays,
  createFilterFromPreset,
  DAY_LABELS,
  DEFAULT_DATE_RANGE_FILTER,
  FILTER_PRESETS,
  formatMonthLabel,
  getFilterSummary,
  getPresetRange,
  normalizeRange,
  resolveFilterRange,
  shiftMonth,
  startOfMonth,
  type DateRangeFilter,
  type DateRangePreset,
} from '../lib/dateRangeFilter'

type DateRangeFilterProps = {
  value?: DateRangeFilter
  onApply: (value: DateRangeFilter) => void
}

export function DateRangeFilter({ value = DEFAULT_DATE_RANGE_FILTER, onApply }: DateRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [draftFilter, setDraftFilter] = useState<DateRangeFilter>(value)
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()))

  const filterSummary = useMemo(() => getFilterSummary(value), [value])
  const draftRange = resolveFilterRange(draftFilter)
  const hasIncompleteFixedRange =
    draftFilter.mode === 'fixed' &&
    draftFilter.preset !== 'all_time' &&
    (!draftRange.startDate || !draftRange.endDate)
  const calendarMonths = [visibleMonth, shiftMonth(visibleMonth, 1)]

  const openFilter = () => {
    setDraftFilter(value)
    setVisibleMonth(startOfMonth(new Date(resolveFilterRange(value).startDate ?? new Date())))
    setIsOpen(true)
  }

  const closeFilter = () => {
    setDraftFilter(value)
    setIsOpen(false)
  }

  const applyFilter = () => {
    if (hasIncompleteFixedRange) {
      return
    }

    onApply({
      ...draftFilter,
      ...normalizeRange(draftRange.startDate, draftRange.endDate),
    })
    setIsOpen(false)
  }

  const updateDraftDate = (field: 'startDate' | 'endDate', nextValue: string) => {
    setDraftFilter((current) => {
      const next = {
        ...current,
        mode: 'fixed' as const,
        preset: 'custom' as const,
        [field]: nextValue || null,
      }

      return {
        ...next,
        ...normalizeRange(next.startDate, next.endDate),
      }
    })
  }

  const selectPreset = (preset: DateRangePreset) => {
    setDraftFilter(createFilterFromPreset(preset, draftFilter.mode))

    const range = getPresetRange(preset)
    setVisibleMonth(startOfMonth(new Date(range.startDate ?? new Date())))
  }

  const selectCalendarDate = (nextValue: string) => {
    setDraftFilter((current) => {
      const nextRange = resolveFilterRange(current)

      if (!nextRange.startDate || !nextRange.endDate || nextRange.startDate !== nextRange.endDate) {
        return {
          mode: 'fixed',
          preset: 'custom',
          startDate: nextValue,
          endDate: nextValue,
        }
      }

      return {
        mode: 'fixed',
        preset: 'custom',
        ...normalizeRange(nextRange.startDate, nextValue),
      }
    })
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => (isOpen ? closeFilter() : openFilter())}
        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100"
      >
        <CalendarDays className="h-4 w-4" />
        {filterSummary}
        <ChevronDown className="h-4 w-4" />
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-[calc(100%+12px)] z-20 w-[min(920px,calc(100vw-5rem))] overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl">
          <div className="grid lg:grid-cols-[190px_minmax(0,1fr)]">
            <aside className="border-b border-gray-200 bg-gray-50/80 p-3 lg:border-b-0 lg:border-r">
              <div className="space-y-1">
                {FILTER_PRESETS.map((preset) => {
                  const isActive = draftFilter.preset === preset.key

                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => selectPreset(preset.key)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                        isActive ? 'bg-blue-50 font-semibold text-blue-700' : 'text-gray-700 hover:bg-white'
                      }`}
                    >
                      <span>{preset.label}</span>
                      {isActive ? <span className="text-base">✓</span> : null}
                    </button>
                  )
                })}
              </div>
            </aside>

            <section className="p-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-xl bg-gray-100 p-1">
                  {(['fixed', 'rolling'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDraftFilter((current) => ({ ...current, mode }))}
                      className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                        draftFilter.mode === mode ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    type="date"
                    value={draftRange.startDate ?? ''}
                    onChange={(event) => updateDraftDate('startDate', event.target.value)}
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-blue-400"
                  />
                  <span className="text-gray-400">→</span>
                  <input
                    type="date"
                    value={draftRange.endDate ?? ''}
                    onChange={(event) => updateDraftDate('endDate', event.target.value)}
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-700 shadow-sm outline-none transition focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="mt-6 grid gap-6 xl:grid-cols-2">
                {calendarMonths.map((month, index) => {
                  const days = buildCalendarDays(month)

                  return (
                    <div key={`${month.getFullYear()}-${month.getMonth()}`}>
                      <div className="mb-4 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setVisibleMonth((current) => shiftMonth(current, index === 0 ? -1 : 1))}
                          className="rounded-full p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                        >
                          {index === 0 ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        <div className="text-sm font-semibold text-gray-900">{formatMonthLabel(month)}</div>
                        <div className="h-6 w-6" />
                      </div>

                      <div className="grid grid-cols-7 gap-y-2 text-center text-xs font-medium text-gray-400">
                        {DAY_LABELS.map((label) => (
                          <div key={label}>{label}</div>
                        ))}
                      </div>

                      <div className="mt-3 grid grid-cols-7 gap-1.5">
                        {days.map((day) => {
                          const selectionStart = draftRange.startDate
                          const selectionEnd = draftRange.endDate ?? draftRange.startDate
                          const isSelected = day.value === selectionStart || day.value === selectionEnd
                          const isInRange =
                            !!selectionStart && !!selectionEnd && day.value >= selectionStart && day.value <= selectionEnd

                          return (
                            <button
                              key={day.value}
                              type="button"
                              onClick={() => selectCalendarDate(day.value)}
                              className={`flex h-10 items-center justify-center rounded-xl text-sm transition ${
                                isSelected
                                  ? 'bg-gray-900 font-semibold text-white'
                                  : isInRange
                                    ? 'bg-blue-50 text-blue-700'
                                    : day.outsideMonth
                                      ? 'text-gray-300 hover:bg-gray-50'
                                      : 'text-gray-700 hover:bg-gray-100'
                              }`}
                            >
                              {day.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={closeFilter}
                  className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={applyFilter}
                  disabled={hasIncompleteFixedRange}
                  className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  Apply
                </button>
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </div>
  )
}