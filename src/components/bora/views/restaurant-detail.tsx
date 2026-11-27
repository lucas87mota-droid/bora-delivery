'use client'

import { useEffect, useState } from 'react'
import { fetchFoodsByRestaurant, fetchRestaurant, formatPrice } from '@/lib/api'
import type { Food, Restaurant } from '@/lib/types'
import { navigate } from '@/lib/router'
import { useApi } from '@/components/bora/use-api'
import {
  ArrowLeft,
  Share,
  Heart,
  MapPin,
  ChevronRight,
} from '@/components/bora/icons'
import { FallbackBanner, LoadingState, ErrorState, DetailSkeleton } from '@/components/bora/shared'

export function RestaurantDetail({ id }: { id: number }) {
  const { data, isLoading, isError, error } = useApi(`restaurants/${id}`, () => fetchRestaurant(id))
  const restaurant = data?.data ?? null
  const [foods, setFoods] = useState<Food[]>([])

  useEffect(() => {
    let active = true
    fetchFoodsByRestaurant(id).then((f) => {
      if (active) setFoods(f)
    })
    return () => {
      active = false
    }
  }, [id])

  if (isLoading) return <DetailSkeleton />
  if (isError)
    return <ErrorState message={error instanceof Error ? error.message : 'Erro ao carregar restaurante'} />
  if (!restaurant) return <ErrorState message="Restaurante não encontrado." />

  return (
    <>
      {data?.fallback && <FallbackBanner />}

      <div className="detail-navbar">
        <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
          <ArrowLeft size={18} />
        </button>
        <div className="nav-title">Restaurante</div>
        <button className="icon-button" aria-label="Compartilhar">
          <Share size={16} />
        </button>
      </div>

      <div className="detail-hero">
        <img src={restaurant.cover || restaurant.image} alt={restaurant.name} />
        <span className="fav-btn">
          <Heart />
        </span>
      </div>

      <div className="rest-id">
        <h1>{restaurant.name}</h1>
        {restaurant.isOpen === false ? (
          <span className="tag-green" style={{ background: '#fce8e6', color: '#c9331f' }}>
            ● Fechado
          </span>
        ) : (
          <span className="tag-green">● Aberto</span>
        )}
      </div>
      <p className="rest-sub">{restaurant.description}</p>
      <p className="rest-sub-2">
        {restaurant.cuisine || restaurant.category} · {restaurant.distance}
      </p>

      <div className="stats-bar">
        <div className="col">
          <div className="num">★ {restaurant.rating?.toFixed(1) ?? '—'}</div>
          <div className="lbl">{restaurant.reviews ?? 0} avaliações</div>
        </div>
        <div className="col">
          <div className="num">{restaurant.deliveryTime ?? '—'}</div>
          <div className="lbl">tempo de entrega</div>
        </div>
        <div className="col">
          <div className="num">
            {restaurant.freeDelivery ? 'Grátis' : formatPrice(restaurant.deliveryFee ?? 0)}
          </div>
          <div className="lbl">taxa de entrega</div>
        </div>
      </div>

      <div className="addr-line">
        <MapPin size={14} className="pin" />
        <span>
          {restaurant.address} · {restaurant.hours}
        </span>
      </div>

      <div className="section-title">
        <h2>Feito pra matar a fome</h2>
        <span className="count-link">Cardápio</span>
      </div>

      <div className="chip-row">
        <button className="chip is-active">Mais pedidos</button>
        <button className="chip">Burgers</button>
        <button className="chip">Porções</button>
      </div>

      {foods.length === 0 ? (
        <LoadingState label="Sem itens cadastrados ainda." />
      ) : (
        foods.map((f) => <MenuItemRow key={f.id} food={f} />)
      )}

      <p className="disclaimer">Dados ilustrativos</p>
    </>
  )
}

function MenuItemRow({ food }: { food: Food }) {
  return (
    <a
      className="menu-item"
      href={`#/foods/${food.id}`}
      onClick={(e) => {
        e.preventDefault()
        navigate(`#/foods/${food.id}`)
      }}
    >
      <img className="thumb" src={food.image} alt={food.name} />
      <div>
        <div className="brand">{food.restaurantName}</div>
        <div className="name">{food.name}</div>
        <div className="desc">{food.description}</div>
        <div className="price">{formatPrice(food.price)}</div>
      </div>
      <span className="add-btn">+</span>
    </a>
  )
}

export { ChevronRight }
