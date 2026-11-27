'use client'

import { useCart } from '@/components/providers/cart-provider'
import { formatPrice } from '@/lib/api'
import { navigate } from '@/lib/router'
import { Trash, Plus, Minus, ShoppingBag } from '@/components/bora/icons'
import { useAuth } from '@/components/providers/auth-provider'

export function Cart() {
  const cart = useCart()
  const { user } = useAuth()

  if (cart.items.length === 0) {
    return (
      <>
        <p className="eyebrow">Seu pedido</p>
        <h1 className="page-title">Carrinho vazio.</h1>
        <p className="page-subtitle">Adicione pratos dos restaurantes para ver o total aqui.</p>
        <button
          className="btn-primary"
          style={{ width: 'auto', margin: '8px 0 0', padding: '0 24px', display: 'inline-flex' }}
          onClick={() => navigate('#/foods')}
        >
          Ver pratos
        </button>
        <div className="state" style={{ marginTop: 32 }}>
          <ShoppingBag size={48} style={{ opacity: 0.4 }} />
          <p>Nada no carrinho ainda.</p>
        </div>
      </>
    )
  }

  const restaurants = new Set(cart.items.map((it) => it.food.restaurantName))

  function handleCheckout() {
    if (!user) {
      navigate('#/login?next=/checkout')
      return
    }
    navigate('#/checkout')
  }

  return (
    <>
      <p className="eyebrow">Seu pedido</p>
      <h1 className="page-title">Carrinho.</h1>
      <p className="page-subtitle">
        {cart.count} {cart.count === 1 ? 'item' : 'itens'} de {restaurants.size}{' '}
        {restaurants.size === 1 ? 'restaurante' : 'restaurantes'}.
      </p>

      <div className="cart-list">
        {cart.items.map((it) => {
          const addons = (it.addonIds || [])
            .map((aid) => (it.food.addons || []).find((a) => a.id === aid))
            .filter(Boolean)
          return (
            <div key={it.key} className="cart-item">
              <img className="ci-thumb" src={it.food.image} alt={it.food.name} />
              <div className="ci-body">
                <div className="ci-brand">{it.food.restaurantName}</div>
                <div className="ci-name">{it.food.name}</div>
                {addons.length > 0 && (
                  <div className="ci-addons">+ {addons.map((a) => a!.name).join(', ')}</div>
                )}
                <div className="ci-bottom">
                  <div className="ci-stepper">
                    <button onClick={() => cart.updateQty(it.key, -1)} aria-label="Diminuir">
                      <Minus size={14} />
                    </button>
                    <span className="ci-qty">{it.qty}</span>
                    <button onClick={() => cart.updateQty(it.key, +1)} aria-label="Aumentar">
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="ci-price">{formatPrice(cart.lineTotal(it))}</span>
                </div>
              </div>
              <button
                className="ci-remove"
                aria-label="Remover"
                onClick={() => cart.remove(it.key)}
              >
                <Trash size={16} />
              </button>
            </div>
          )
        })}
      </div>

      <button className="cart-clear" onClick={() => { if (confirm('Esvaziar o carrinho inteiro?')) cart.clear() }}>
        Esvaziar carrinho
      </button>

      <div className="cart-summary">
        <div className="summary-row">
          <span>Subtotal</span>
          <span>{formatPrice(cart.subtotal)}</span>
        </div>
        <div className="summary-row">
          <span>Taxa de entrega</span>
          <span>{formatPrice(cart.deliveryFee)}</span>
        </div>
        <div className="summary-row summary-total">
          <span>Total</span>
          <span>{formatPrice(cart.total)}</span>
        </div>
      </div>

      <button
        className="btn-primary"
        style={{ width: '100%', marginTop: 12 }}
        onClick={handleCheckout}
      >
        {user ? `Finalizar pedido · ${formatPrice(cart.total)}` : 'Entrar para finalizar'}
      </button>

      <p className="disclaimer">Dados ilustrativos</p>
    </>
  )
}
