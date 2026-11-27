'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { CartItem, Food, FoodAddon } from '@/lib/types'

const CART_KEY = 'bora.cart.v1'
export const DELIVERY_FEE = 5.9

interface CartContextValue {
  items: CartItem[]
  count: number
  subtotal: number
  deliveryFee: number
  total: number
  add: (food: Food, qty: number, addonIds: number[]) => void
  updateQty: (key: string, delta: number) => void
  remove: (key: string) => void
  clear: () => void
  lineTotal: (item: CartItem) => number
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

function makeKey(foodId: number, addonIds: number[]): string {
  return `${foodId}::${[...addonIds].sort().join(',')}`
}

function loadFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  // Lazy initializer: carrega do localStorage UMA vez no primeiro render do client.
  const [items, setItems] = useState<CartItem[]>(() => loadFromStorage())

  // Persistência: sempre que items muda, salva.
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
    } catch {}
  }, [items])

  function add(food: Food, qty: number, addonIds: number[]) {
    const key = makeKey(food.id, addonIds)
    setItems((prev) => {
      const existing = prev.find((it) => it.key === key)
      if (existing) {
        return prev.map((it) => (it.key === key ? { ...it, qty: it.qty + qty } : it))
      }
      const newItem: CartItem = {
        key,
        food: {
          id: food.id,
          name: food.name,
          price: food.price,
          image: food.image,
          restaurantName: food.restaurantName,
          addons: food.addons || [],
        },
        qty,
        addonIds: [...addonIds],
      }
      return [...prev, newItem]
    })
  }

  function updateQty(key: string, delta: number) {
    setItems((prev) =>
      prev
        .map((it) => (it.key === key ? { ...it, qty: Math.max(1, it.qty + delta) } : it))
    )
  }

  function remove(key: string) {
    setItems((prev) => prev.filter((it) => it.key !== key))
  }

  function clear() {
    setItems([])
  }

  function lineTotal(item: CartItem): number {
    const addonsTotal = (item.addonIds || []).reduce((sum, id) => {
      const a = (item.food.addons || []).find((x: FoodAddon) => x.id === id)
      return sum + (a ? a.price : 0)
    }, 0)
    return (item.food.price + addonsTotal) * item.qty
  }

  const count = items.reduce((s, it) => s + it.qty, 0)
  const subtotal = items.reduce((s, it) => s + lineTotal(it), 0)
  const deliveryFee = items.length === 0 ? 0 : DELIVERY_FEE
  const total = subtotal + deliveryFee

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        subtotal,
        deliveryFee,
        total,
        add,
        updateQty,
        remove,
        clear,
        lineTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart precisa estar dentro de CartProvider')
  return ctx
}
