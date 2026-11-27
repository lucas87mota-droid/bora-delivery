'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/providers/auth-provider'
import { getSupabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/api'
import { navigate } from '@/lib/router'
import type { OrderRow, OrderItemRow } from '@/lib/types'
import { ArrowLeft, Receipt } from '@/components/bora/icons'

export function Orders() {
  const { user, loading, configured } = useAuth()
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || !configured) {
      setIsLoading(false)
      return
    }
    let active = true
    ;(async () => {
      setIsLoading(true)
      try {
        const supabase = getSupabase()
        // Pega pedidos do usuário
        const { data: ords, error: oErr } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (oErr) throw new Error(oErr.message)
        if (!ords || ords.length === 0) {
          if (active) {
            setOrders([])
            setIsLoading(false)
          }
          return
        }

        // Pega itens de todos os pedidos
        const orderIds = ords.map((o) => o.id)
        const { data: items, error: iErr } = await supabase
          .from('order_items')
          .select('*')
          .in('order_id', orderIds)

        if (iErr) throw new Error(iErr.message)

        const itemsByOrder = (items || []).reduce<Record<string, OrderItemRow[]>>((acc, it) => {
          acc[it.order_id] = acc[it.order_id] || []
          acc[it.order_id].push(it as OrderItemRow)
          return acc
        }, {})

        if (active) {
          setOrders(
            ords.map((o) => ({
              ...o,
              items: itemsByOrder[o.id] || [],
            })) as OrderRow[],
          )
          setIsLoading(false)
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar pedidos')
          setIsLoading(false)
        }
      }
    })()
    return () => {
      active = false
    }
  }, [user, configured])

  if (loading || isLoading) {
    return (
      <>
        <div className="detail-navbar">
          <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
            <ArrowLeft size={18} />
          </button>
          <div className="nav-title">Meus pedidos</div>
          <div style={{ width: 36 }} />
        </div>
        <div className="state">
          <div className="spinner" />
          <div>Carregando pedidos…</div>
        </div>
      </>
    )
  }

  if (!user) {
    return (
      <>
        <div className="detail-navbar">
          <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
            <ArrowLeft size={18} />
          </button>
          <div className="nav-title">Meus pedidos</div>
          <div style={{ width: 36 }} />
        </div>
        <p className="eyebrow">Histórico</p>
        <h1 className="page-title">Faça login para ver seus pedidos.</h1>
        <p className="page-subtitle">Os pedidos são salvos por usuário no Supabase.</p>
        <button
          className="btn-primary"
          style={{ width: 'auto', padding: '0 24px', display: 'inline-flex' }}
          onClick={() => navigate('#/login?next=/orders')}
        >
          Entrar
        </button>
      </>
    )
  }

  return (
    <>
      <div className="detail-navbar">
        <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
          <ArrowLeft size={18} />
        </button>
        <div className="nav-title">Meus pedidos</div>
        <div style={{ width: 36 }} />
      </div>

      <p className="eyebrow">Histórico</p>
      <h1 className="page-title">Seus pedidos.</h1>
      <p className="page-subtitle">Acompanhe seus pedidos finalizados.</p>

      {error && (
        <div className="fallback-banner" style={{ color: 'var(--coral)', background: 'var(--coral-tint)', borderColor: 'var(--coral)' }}>
          <strong>Erro:</strong> <span>{error}</span>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="state">
          <Receipt size={48} style={{ opacity: 0.4 }} />
          <p>Você ainda não fez pedidos.</p>
          <button
            className="btn-secondary"
            style={{ marginTop: 16, display: 'inline-flex' }}
            onClick={() => navigate('#/foods')}
          >
            Ver pratos
          </button>
        </div>
      ) : (
        orders.map((o) => {
          const d = new Date(o.created_at)
          const dateStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) +
            ' · ' +
            d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          return (
            <div key={o.id} className="order-card">
              <div className="order-head">
                <span className="order-num">Pedido #{o.id.slice(0, 8)}</span>
                <span className="order-date">{dateStr}</span>
              </div>
              <span className="order-status">{o.status || 'confirmed'}</span>
              <div className="order-items">
                {o.items.map((it) => (
                  <div key={it.id}>
                    {it.qty}× {it.food_name}
                    {it.restaurant_name ? ` — ${it.restaurant_name}` : ''}
                  </div>
                ))}
              </div>
              {o.address_summary && (
                <div className="order-items" style={{ marginTop: 8, color: 'var(--muted)' }}>
                  📍 {o.address_summary}
                </div>
              )}
              <div className="order-total">
                <span>Total</span>
                <span>{formatPrice(Number(o.total))}</span>
              </div>
            </div>
          )
        })
      )}

      <p className="disclaimer">Dados ilustrativos</p>
    </>
  )
}
