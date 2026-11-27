'use client'

import { useMemo, useState } from 'react'
import { fetchFood, formatPrice } from '@/lib/api'
import type { Food } from '@/lib/types'
import { navigate } from '@/lib/router'
import { useApi } from '@/components/bora/use-api'
import { useCart } from '@/components/providers/cart-provider'
import { ArrowLeft, Share, Heart, Store, ChevronRight, Clock, Check } from '@/components/bora/icons'
import { FallbackBanner, ErrorState, DetailSkeleton } from '@/components/bora/shared'

export function FoodDetail({ id }: { id: number }) {
  const { data, isLoading, isError, error } = useApi(`foods/${id}`, () => fetchFood(id))
  const food = data?.data ?? null
  const cart = useCart()

  const [qty, setQty] = useState(1)
  const [selectedAddons, setSelectedAddons] = useState<Set<number>>(new Set())
  const [added, setAdded] = useState(false)

  const addons = food?.addons || []

  const lineTotal = useMemo(() => {
    if (!food) return 0
    const addonsTotal = Array.from(selectedAddons).reduce((s, aid) => {
      const a = addons.find((x) => x.id === aid)
      return s + (a ? a.price : 0)
    }, 0)
    return (food.price + addonsTotal) * qty
  }, [food, qty, selectedAddons, addons])

  if (isLoading) return <DetailSkeleton />
  if (isError)
    return <ErrorState message={error instanceof Error ? error.message : 'Erro ao carregar prato'} />
  if (!food) return <ErrorState message="Prato não encontrado." />

  function toggleAddon(addonId: number) {
    setSelectedAddons((prev) => {
      const next = new Set(prev)
      if (next.has(addonId)) {
        next.delete(addonId)
      } else {
        if (next.size >= 2) return prev
        next.add(addonId)
      }
      return next
    })
  }

  function handleAdd() {
    cart.add(food!, qty, Array.from(selectedAddons))
    setAdded(true)
    setTimeout(() => {
      setAdded(false)
      navigate('#/cart')
    }, 700)
  }

  return (
    <>
      {data?.fallback && <FallbackBanner />}

      <div className="detail-navbar">
        <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
          <ArrowLeft size={18} />
        </button>
        <div className="nav-title">Detalhe do prato</div>
        <button className="icon-button" aria-label="Compartilhar">
          <Share size={16} />
        </button>
      </div>

      <div className="detail-hero">
        <img src={food.image} alt={food.name} />
        {food.isTop && <span className="top-badge">🔥 MAIS PEDIDO</span>}
        <span className="fav-btn">
          <Heart />
        </span>
      </div>

      <div className="detail-title">
        <div>
          <h1>{food.name}</h1>
          <span className="serves">🍴 Serve {food.serves ?? 1} pessoa{food.serves === 1 ? '' : 's'}</span>
        </div>
        <span className="price">{formatPrice(food.price)}</span>
      </div>

      <a
        className="rest-line"
        href={`#/restaurants/${food.restaurantId}`}
        onClick={(e) => {
          e.preventDefault()
          navigate(`#/restaurants/${food.restaurantId}`)
        }}
      >
        <Store size={16} style={{ color: 'var(--coral)' }} />
        <span>
          <span className="brand-name">{food.restaurantName}</span>
          <span className="brand-time" style={{ marginLeft: 8 }}>
            {food.restaurantTime}
          </span>
        </span>
        <ChevronRight />
      </a>

      <p className="description">{food.description}</p>

      <div className="info-capsule">
        <Clock size={14} />
        Restaurante aberto até 23h00
      </div>

      {addons.length > 0 && (
        <div className="custom-card">
          <div className="custom-head">
            <h3>Do seu jeito</h3>
            <span className="meta">Opcional · até 2</span>
          </div>
          {addons.map((a) => (
            <label key={a.id} className="custom-row">
              <input
                type="checkbox"
                checked={selectedAddons.has(a.id)}
                onChange={() => toggleAddon(a.id)}
              />
              <span className="label">{a.name}</span>
              <span className="add-price">+ {formatPrice(a.price)}</span>
            </label>
          ))}
        </div>
      )}

      <div className="action-bar">
        <div className="stepper">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuir">−</button>
          <span className="qty">{qty}</span>
          <button onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="Aumentar">+</button>
        </div>
        <button className="btn-primary" onClick={handleAdd} disabled={added}>
          {added ? (
            <>
              <Check size={16} /> Adicionado!
            </>
          ) : (
            <>Adicionar · {formatPrice(lineTotal)}</>
          )}
        </button>
      </div>

      <p className="disclaimer">Dados ilustrativos</p>
    </>
  )
}
