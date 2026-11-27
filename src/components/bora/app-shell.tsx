'use client'

import { useHashRoute, navigate } from '@/lib/router'
import { useCart } from '@/components/providers/cart-provider'
import { useAuth } from '@/components/providers/auth-provider'
import { ShoppingBag, Store, Utensils, Users, UserIcon, LogOut, Receipt } from '@/components/bora/icons'
import { RestaurantsList } from './views/restaurants-list'
import { RestaurantDetail } from './views/restaurant-detail'
import { FoodsList } from './views/foods-list'
import { FoodDetail } from './views/food-detail'
import { UsersList } from './views/users-list'
import { UserDetail } from './views/user-detail'
import { Cart } from './views/cart'
import { Login, Signup } from './views/auth'
import { Checkout } from './views/checkout'
import { Orders } from './views/orders'

export function AppShell() {
  const route = useHashRoute()
  const cart = useCart()
  const { user, signOut } = useAuth()

  const isListRoute =
    ['restaurants', 'foods', 'users'].includes(route.entity) && route.id === null
  const isCartRoute = route.entity === 'cart'
  const isCheckoutOrOrders = route.entity === 'checkout' || route.entity === 'orders'
  const showHeader = isListRoute || isCartRoute || isCheckoutOrOrders || route.entity === 'login' || route.entity === 'signup'

  // Limpa query params do hash se houver (ex: #/login?next=/checkout)
  const entityClean = route.entity.split('?')[0]

  return (
    <div className="phone-frame">
      {showHeader && <Header cartCount={cart.count} user={user} onSignOut={signOut} />}

      <main className="app-content" aria-live="polite">
        {renderRoute(entityClean, route.id)}
      </main>

      <TabBar active={isListRoute ? entityClean : null} />
    </div>
  )
}

function renderRoute(entity: string, id: number | string | null) {
  switch (entity) {
    case 'restaurants':
      return id === null ? <RestaurantsList /> : <RestaurantDetail id={typeof id === 'string' ? Number(id) || 0 : id} />
    case 'foods':
      return id === null ? <FoodsList /> : <FoodDetail id={typeof id === 'string' ? Number(id) || 0 : id} />
    case 'users':
      return id === null ? <UsersList /> : <UserDetail id={id} />
    case 'cart':
      return <Cart />
    case 'login':
      return <Login next={getNextFromHash()} />
    case 'signup':
      return <Signup next={getNextFromHash()} />
    case 'checkout':
      return <Checkout />
    case 'orders':
      return <Orders />
    default:
      return <RestaurantsList />
  }
}

function getNextFromHash(): string | undefined {
  if (typeof window === 'undefined') return undefined
  const m = window.location.hash.match(/\?next=([^&]+)/)
  return m ? m[1] : undefined
}

function Header({
  cartCount,
  user,
  onSignOut,
}: {
  cartCount: number
  user: ReturnType<typeof useAuth>['user']
  onSignOut: () => Promise<void>
}) {
  return (
    <header className="app-header">
      <a
        href="#/restaurants"
        className="logo"
        onClick={(e) => {
          e.preventDefault()
          navigate('#/restaurants')
        }}
      >
        bora<span className="logo-dot">.</span>
      </a>
      <div className="delivery-loc">
        <span className="loc-eyebrow">Entrega em</span>
        <button className="loc-button" type="button">
          <span>Santo Antonio da Patrulha, RS</span>
          <ChevronDownSmall />
        </button>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {user ? (
          <>
            <a
              href="#/orders"
              className="icon-button"
              aria-label="Meus pedidos"
              onClick={(e) => {
                e.preventDefault()
                navigate('#/orders')
              }}
            >
              <Receipt size={18} />
            </a>
            <button
              className="icon-button"
              aria-label="Sair"
              onClick={onSignOut}
              title="Sair"
            >
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <a
            href="#/login"
            className="icon-button"
            aria-label="Entrar"
            onClick={(e) => {
              e.preventDefault()
              navigate('#/login')
            }}
          >
            <UserIcon size={18} />
          </a>
        )}
        <a
          href="#/cart"
          className="icon-button"
          aria-label="Carrinho"
          onClick={(e) => {
            e.preventDefault()
            navigate('#/cart')
          }}
        >
          <ShoppingBag size={18} />
          <span className={`cart-badge ${cartCount > 0 ? 'is-visible' : ''}`}>{cartCount}</span>
        </a>
      </div>
    </header>
  )
}

function ChevronDownSmall() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function TabBar({ active }: { active: string | null }) {
  const items: { key: string; label: string; icon: React.ReactNode }[] = [
    { key: 'restaurants', label: 'Restaurantes', icon: <Store size={22} /> },
    { key: 'foods', label: 'Pratos', icon: <Utensils size={22} /> },
    { key: 'users', label: 'Pessoas', icon: <Users size={22} /> },
  ]
  return (
    <nav className="tab-bar" aria-label="Navegação principal">
      {items.map((it) => (
        <a
          key={it.key}
          className={`tab-item ${active === it.key ? 'is-active' : ''}`}
          href={`#/${it.key}`}
          onClick={(e) => {
            e.preventDefault()
            navigate(`#/${it.key}`)
          }}
        >
          {it.icon}
          <span>{it.label}</span>
        </a>
      ))}
    </nav>
  )
}
