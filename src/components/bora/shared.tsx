'use client'

import { AlertTriangle, Loader2, WifiOff } from '@/components/bora/icons'

export function LoadingState({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="state">
      <Loader2 size={24} style={{ animation: 'spin 0.7s linear infinite', marginBottom: 10 }} />
      <div>{label}</div>
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="state error" role="alert">
      <AlertTriangle size={24} style={{ marginBottom: 8 }} />
      <div>Erro ao carregar dados</div>
      <small style={{ display: 'block', marginTop: 4 }}>{message}</small>
    </div>
  )
}

export function FallbackBanner() {
  return (
    <div className="fallback-banner">
      <WifiOff size={16} />
      <span>
        <strong>Modo demonstração.</strong> A API{' '}
        <code>apifakedelivery.vercel.app</code> está indisponível; exibindo dados de exemplo.
      </span>
    </div>
  )
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="food-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
        }}>
          <div className="skeleton" style={{ aspectRatio: '4 / 3' }} />
          <div style={{ padding: 10 }}>
            <div className="skeleton" style={{ height: 10, width: '60%', marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 14, width: '80%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <>
      <div className="skeleton" style={{ height: 220, borderRadius: 'var(--radius-lg)', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 28, width: '60%', marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 14, width: '100%', marginBottom: 4 }} />
      <div className="skeleton" style={{ height: 14, width: '70%' }} />
    </>
  )
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="list-card">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '44px 1fr auto', gap: 12, padding: 12 }}>
          <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%' }} />
          <div>
            <div className="skeleton" style={{ height: 12, width: '40%', marginBottom: 6 }} />
            <div className="skeleton" style={{ height: 10, width: '60%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}
