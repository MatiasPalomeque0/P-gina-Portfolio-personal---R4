import type { ReactNode } from 'react'
import { useRevelado } from '../hooks/useRevelado'

interface RevelarSeccionProps {
  children: ReactNode
  className?: string
}

export function RevelarSeccion({ children, className = '' }: RevelarSeccionProps) {
  const { ref, isVisible } = useRevelado<HTMLDivElement>()

  return (
    <div ref={ref} className={`reveal ${isVisible ? 'is-visible' : ''} ${className}`.trim()}>
      {children}
    </div>
  )
}














