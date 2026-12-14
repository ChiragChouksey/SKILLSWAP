import { Component, Suspense, lazy, useState, type ReactNode } from 'react'
import { cn } from '../lib/utils'

const HeroCanvas = lazy(() => import('./HeroCanvas'))

class WebGLErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.hasError ? null : this.props.children
  }
}

export function Hero3D({ className }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (failed || reduced) {
    return (
      <div className={cn('relative flex h-full w-full items-center justify-center', className)}>
        <div className="absolute h-[70%] w-[70%] rounded-full bg-gold/10 blur-[100px]" />
        <div
          className="relative h-56 w-56 rounded-full border border-gold/40 shadow-gold"
          style={{ background: 'radial-gradient(circle at 35% 30%, #E8D6A3, #8f7440 70%)' }}
        />
        <div className="absolute h-72 w-72 animate-[spin_24s_linear_infinite] rounded-full border border-dashed border-gold/30" />
        <div className="absolute h-80 w-80 animate-[spin_36s_linear_infinite_reverse] rounded-full border border-gold/20" />
      </div>
    )
  }

  return (
    <div className={cn('relative h-full w-full', className)}>
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <div className="h-40 w-40 animate-pulse rounded-full bg-gold/10" />
          </div>
        }
      >
        <WebGLErrorBoundary onError={() => setFailed(true)}>
          <HeroCanvas />
        </WebGLErrorBoundary>
      </Suspense>
    </div>
  )
}
