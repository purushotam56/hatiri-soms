import type { ReactNode } from 'react'
import { Surface } from '@heroui/react'

interface MobileWrapperProps {
  children: ReactNode
  fullHeight?: boolean
}

export default function MobileWrapper({ children, fullHeight = true }: MobileWrapperProps) {
  const heightClass = fullHeight ? 'min-h-screen' : ''
  
  return (
    <Surface className={`${heightClass} bg-gradient-to-b from-amber-50 to-amber-100 flex items-center justify-center px-4 py-8`}>
      <div className="w-full max-w-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {children}
        </div>
      </div>
    </Surface>
  )
}
