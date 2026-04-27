import { Pagination as HeroPagination } from '@heroui/react'

type AdminPaginationProps = {
  currentPage: number
  lastPage: number
  total: number
  perPage: number
  loading?: boolean
  onPageChange: (page: number) => void
  itemLabel?: string
}

function buildPages(current: number, last: number): (number | 'ellipsis')[] {
  if (last <= 7) {
    return Array.from({ length: last }, (_, i) => i + 1)
  }

  const pages: (number | 'ellipsis')[] = [1]

  if (current <= 4) {
    pages.push(2, 3, 4, 5, 'ellipsis', last)
  } else if (current >= last - 3) {
    pages.push('ellipsis', last - 4, last - 3, last - 2, last - 1, last)
  } else {
    pages.push('ellipsis', current - 1, current, current + 1, 'ellipsis', last)
  }

  return pages
}

export function Pagination({
  currentPage,
  lastPage,
  total,
  perPage,
  loading = false,
  onPageChange,
  itemLabel = 'results',
}: AdminPaginationProps) {
  const from = total === 0 ? 0 : (currentPage - 1) * perPage + 1
  const to = Math.min(currentPage * perPage, total)
  const pages = buildPages(currentPage, lastPage)

  return (
    <div className={`w-full px-4 py-3 ${loading ? 'pointer-events-none opacity-60' : ''}`}>
      <HeroPagination className="justify-between">
        <HeroPagination.Summary>
          Showing {from.toLocaleString('en-IN')}-{to.toLocaleString('en-IN')} of{' '}
          {total.toLocaleString('en-IN')} {itemLabel}
        </HeroPagination.Summary>
        <HeroPagination.Content>
          <HeroPagination.Item>
            <HeroPagination.Previous
              isDisabled={currentPage <= 1}
              onPress={() => onPageChange(currentPage - 1)}
            >
              <HeroPagination.PreviousIcon />
              <span>Previous</span>
            </HeroPagination.Previous>
          </HeroPagination.Item>

          {pages.map((p, i) =>
            p === 'ellipsis' ? (
              <HeroPagination.Item key={`ellipsis-${i}`}>
                <HeroPagination.Ellipsis />
              </HeroPagination.Item>
            ) : (
              <HeroPagination.Item key={p}>
                <HeroPagination.Link
                  isActive={p === currentPage}
                  onPress={() => onPageChange(p)}
                >
                  {p}
                </HeroPagination.Link>
              </HeroPagination.Item>
            )
          )}

          <HeroPagination.Item>
            <HeroPagination.Next
              isDisabled={currentPage >= lastPage}
              onPress={() => onPageChange(currentPage + 1)}
            >
              <span>Next</span>
              <HeroPagination.NextIcon />
            </HeroPagination.Next>
          </HeroPagination.Item>
        </HeroPagination.Content>
      </HeroPagination>
    </div>
  )
}
