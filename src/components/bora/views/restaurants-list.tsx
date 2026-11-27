'use client'

import { useMemo, useState } from 'react'
import { fetchRestaurants } from '@/lib/api'
import type { Restaurant } from '@/lib/types'
import { navigate } from '@/lib/router'
import { useApi } from '@/components/bora/use-api'
import { Search, Sliders, Heart, Star, ChevronRight, Clock } from '@/components/bora/icons'
import { FallbackBanner, LoadingState, GridSkeleton, ErrorState } from '@/components/bora/shared'

export function RestaurantsList() {
  const { data, isLoading, isError, error } = useApi('restaurants', fetchRestaurants)
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<string>('Todos')

  const list: Restaurant[] = data?.data ?? []
  const featured = list.find((r) => r.featured) || list[0]

  // Categorias dinâmicas: deriva dos restaurantes carregados + "Todos"
  const categories = useMemo(() => {
    const cats = new Set<string>()
    list.forEach((r) => { if (r.category) cats.add(r.category) })
    return ['Todos', ...Array.from(cats)]
  }, [list])

  const nearby = useMemo(() => {
    return list.filter((r) => {
      const okCat = cat === 'Todos' || r.category === cat
      const okQuery =
        !query.trim() ||
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        (r.description || '').toLowerCase().includes(query.toLowerCase()) ||
        (r.category || '').toLowerCase().includes(query.toLowerCase())
      // Quando categoria é "Todos", exclui o featured (já tá no card destaque).
      // Quando categoria é específica, inclui todos que batem (mesmo o featured).
      const excludeFeatured = cat === 'Todos' && r === featured
      return okCat && okQuery && !excludeFeatured
    })
  }, [list, cat, query, featured])

  return (

    <>
      {data?.fallback && <FallbackBanner />}

      <p className="eyebrow">Sua próxima descoberta</p>
      <h1 className="page-title">Seu próximo favorito está aqui.</h1>
      <p className="page-subtitle">Comida de perto, feita com carinho.</p>

      <div className="banner-promo">
        <span className="promo-tag">Só hoje: frete grátis na 1ª compra</span>
        <h3>Bora comer bem?</h3>
        <p>Restaurantes pertinho de você, com entrega rápida.</p>
      </div>

      <div className="search">
        <Search />
        <input
          type="search"
          placeholder="Buscar restaurante ou cozinha"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Sliders />
      </div>

      <div className="chip-row">
        {categories.map((c) => (
          <button
            key={c}
            className={`chip ${cat === c ? 'is-active' : ''}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <GridSkeleton count={3} />
      ) : isError ? (
        <ErrorState message={error instanceof Error ? error.message : 'Erro ao carregar'} />
      ) : (
        <>
          {featured && <FeaturedCard restaurant={featured} />}

          <div className="section-title">
            <h2>Pertinho de você</h2>
            <span className="count-link">{nearby.length} restaurantes</span>
          </div>

          {nearby.length === 0 ? (
            <LoadingState label="Nenhum restaurante encontrado." />
          ) : (
            nearby.map((r) => <RestCardRow key={r.id} restaurant={r} />)
          )}
        </>
      )}

      <p className="disclaimer">Dados ilustrativos</p>
    </>
  )
}

function FeaturedCard({ restaurant }: { restaurant: Restaurant }) {
  const fee = restaurant.freeDelivery
    ? 'Entrega grátis'
    : `Entrega ${formatFee(restaurant.deliveryFee)}`
  return (
    <a
      className="rest-card-hero"
      href={`#/restaurants/${restaurant.id}`}
      onClick={(e) => {
        e.preventDefault()
        navigate(`#/restaurants/${restaurant.id}`)
      }}
    >
      <img className="cover" src={restaurant.cover || restaurant.image} alt={restaurant.name} />
      <div className="overlay" />
      {restaurant.badge && <span className="top-badge">{restaurant.badge}</span>}
      <span className="fav-btn" aria-label="Favoritar">
        <Heart />
      </span>
      <span className="hero-name">{restaurant.name}</span>
      <div className="hero-meta">
        ★ {restaurant.rating?.toFixed(1) ?? '—'} · {restaurant.category} · {restaurant.deliveryTime} · {fee}
      </div>
    </a>
  )
}

function RestCardRow({ restaurant }: { restaurant: Restaurant }) {
  const fee = restaurant.freeDelivery
    ? 'Entrega grátis'
    : `Entrega ${formatFee(restaurant.deliveryFee)}`
  return (
    <a
      className="rest-card-row"
      href={`#/restaurants/${restaurant.id}`}
      onClick={(e) => {
        e.preventDefault()
        navigate(`#/restaurants/${restaurant.id}`)
      }}
    >
      <img className="thumb" src={restaurant.image} alt={restaurant.name} />
      <div className="body">
        <div className="name">{restaurant.name}</div>
        <div className="tag">{restaurant.category}</div>
        <div className="meta-line">
          ★ {restaurant.rating?.toFixed(1) ?? '—'} · {restaurant.distance}
        </div>
        <div className="meta-line">
          {restaurant.deliveryTime} · {fee}
        </div>
      </div>
      <ChevronRight />
    </a>
  )
}

function formatFee(n?: number): string {
  if (n === undefined || n === null) return '—'
  return `R$ ${Number(n).toFixed(2).replace('.', ',')}`
}

// Re-export para evitar import circular
export { Star, Clock }
