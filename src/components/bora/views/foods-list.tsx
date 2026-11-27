'use client'

import { useMemo, useState } from 'react'
import { fetchFoods, formatPrice } from '@/lib/api'
import type { Food } from '@/lib/types'
import { navigate } from '@/lib/router'
import { useApi } from '@/components/bora/use-api'
import { Search, Sliders, Heart } from '@/components/bora/icons'
import { FallbackBanner, LoadingState, GridSkeleton, ErrorState } from '@/components/bora/shared'


export function FoodsList() {
  const { data, isLoading, isError, error } = useApi('foods', fetchFoods)
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<string>('Todos')

  const list: Food[] = data?.data ?? []

  // Categorias dinâmicas: deriva dos pratos carregados + "Todos"
  const categories = useMemo(() => {
    const cats = new Set<string>()
    list.forEach((f) => { if (f.category) cats.add(f.category) })
    return ['Todos', ...Array.from(cats)]
  }, [list])

  const filtered = useMemo(() => {
    return list.filter((f) => {
      const okCat = cat === 'Todos' || f.category === cat
      const okQuery =
        !query.trim() ||
        f.name.toLowerCase().includes(query.toLowerCase()) ||
        (f.description || '').toLowerCase().includes(query.toLowerCase()) ||
        (f.restaurantName || '').toLowerCase().includes(query.toLowerCase())
      return okCat && okQuery
    })
  }, [list, cat, query])
  return (

    <>
      {data?.fallback && <FallbackBanner />}

      <p className="eyebrow">Escolha sua próxima mordida</p>
      <h1 className="page-title">Bateu a fome?</h1>
      <p className="page-subtitle">Tem sempre algo gostoso esperando por você.</p>

      <div className="search">
        <Search />
        <input
          type="search"
          placeholder="O que você quer comer hoje?"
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

      <div className="section-title">
        <h2>Favoritos da vizinhança</h2>
        <span className="count-link">{filtered.length} pratos</span>
      </div>

      {isLoading ? (
        <GridSkeleton count={4} />
      ) : isError ? (
        <ErrorState message={error instanceof Error ? error.message : 'Erro ao carregar'} />
      ) : filtered.length === 0 ? (
        <LoadingState label="Nenhum prato encontrado." />
      ) : (
        <div className="food-grid">
          {filtered.map((f) => (
            <FoodCard key={f.id} food={f} />
          ))}
        </div>
      )}

      <p className="disclaimer">Dados ilustrativos</p>
    </>
  )
}

function FoodCard({ food }: { food: Food }) {
  const rating = food.rating ? `★ ${food.rating.toFixed(1)}` : ''
  const time = food.restaurantTime ? `· ${food.restaurantTime}` : ''
  return (
    <a
      className="food-card"
      href={`#/foods/${food.id}`}
      onClick={(e) => {
        e.preventDefault()
        navigate(`#/foods/${food.id}`)
      }}
    >
      <div className="img-wrap">
        <img src={food.image} alt={food.name} />
        <span className="fav-btn">
          <Heart size={14} />
        </span>
      </div>
      <div className="body">
        <div className="brand">{food.restaurantName}</div>
        <div className="name">{food.name}</div>
        {(rating || time) && (
          <div className="meta-line">
            {rating} {time}
          </div>
        )}
        <div className="price-row">
          <span className="price">{formatPrice(food.price)}</span>
          <span className="add-btn" aria-label="Adicionar">+</span>
        </div>
      </div>
    </a>
  )
}
