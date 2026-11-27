'use client'

import { useEffect, useState } from 'react'
import { fetchUser, fetchRestaurant } from '@/lib/api'
import type { Restaurant, User } from '@/lib/types'
import { navigate } from '@/lib/router'
import { useApi } from '@/components/bora/use-api'
import { getSupabase } from '@/lib/supabase'
import { ArrowLeft, Share, MapPin, Mail, ChevronRight, Star } from '@/components/bora/icons'
import { FallbackBanner, ErrorState, DetailSkeleton } from '@/components/bora/shared'

export function UserDetail({ id }: { id: number | string }) {
  const fallbackId = typeof id === 'number' ? id : null
  const { data, isLoading, isError, error } = useApi(
    `users/${fallbackId ?? 'none'}`,
    () => (fallbackId !== null ? fetchUser(fallbackId) : Promise.resolve({ data: null, fallback: false })),
  )
  const fallbackUser = data?.data ?? null

  const [supabaseUser, setSupabaseUser] = useState<User | null>(null)
  const [loadingSupabase, setLoadingSupabase] = useState<boolean>(typeof id === 'string')

  useEffect(() => {
    if (typeof id !== 'string') return
    let active = true
    const supabase = getSupabase()
    supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data: row, error: err }) => {
        if (!active) return
        setLoadingSupabase(false)
        if (err || !row) {
          setSupabaseUser(null)
          return
        }
        setSupabaseUser({
          id: row.id,
          name: row.display_name,
          city: 'Cadastrado no bora.',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(row.display_name)}&background=e03c31&color=fff&bold=true`,
          role: 'Cliente',
          bio: 'Membro da comunidade bora. — cadastrado pelo app.',
          tags: [],
          stats: {
            favorites: 0,
            reviews: 0,
            since: row.created_at ? new Date(row.created_at).getFullYear().toString() : '2026',
          },
          taste: 'Novo por aqui',
          neighborhood: 'Brasil',
          favoriteCount: 0,
        })
      })
    return () => {
      active = false
    }
  }, [id])

  const user = fallbackUser ?? supabaseUser
  const [recRest, setRecRest] = useState<Restaurant | null>(null)

  useEffect(() => {
    if (!user?.recommendedRestaurantId) return
    let active = true
    fetchRestaurant(user.recommendedRestaurantId).then(({ data: restData }) => {
      if (active && restData) setRecRest(restData)
    })
    return () => {
      active = false
    }
  }, [user])

  if (isLoading || loadingSupabase) return <DetailSkeleton />
  if (isError && !fallbackUser && !supabaseUser)
    return <ErrorState message={error instanceof Error ? error.message : 'Erro ao carregar perfil'} />
  if (!user) return <ErrorState message="Perfil não encontrado." />

  const tags = user.tags || []
  const stats = user.stats || { favorites: 0, reviews: 0, since: '—' }
  const review = user.review
  const isSupabaseProfile = typeof user.id === 'string'

  return (
    <>
      {data?.fallback && <FallbackBanner />}

      <div className="detail-navbar">
        <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
          <ArrowLeft size={18} />
        </button>
        <div className="nav-title">Perfil</div>
        <button className="icon-button" aria-label="Compartilhar">
          <Share size={16} />
        </button>
      </div>

      <div className="profile-head">
        <img className="avatar" src={user.avatar} alt={user.name} />
        <div>
          <p className="eyebrow" style={{ marginBottom: 4 }}>
            {isSupabaseProfile ? 'Cadastrado no bora.' : 'Gente da bora.'}
          </p>
          <h1>{user.name}</h1>
          <span className="loc">
            <MapPin size={12} /> {user.address || user.city}
          </span>
        </div>
      </div>

      <p className="bio">{user.bio}</p>

      {tags.length > 0 && (
        <div className="chips-list">
          {tags.map((t) => (
            <span key={t} className="chip-outline">{t}</span>
          ))}
        </div>
      )}

      <div className="stats-bar">
        <div className="col">
          <div className="num big">{stats.favorites}</div>
          <div className="lbl">favoritos</div>
        </div>
        <div className="col">
          <div className="num big">{stats.reviews}</div>
          <div className="lbl">avaliações</div>
        </div>
        <div className="col">
          <div className="num big">{stats.since}</div>
          <div className="lbl">na bora desde</div>
        </div>
      </div>

      <div className="section-title">
        <h2>Um pouco sobre {user.name.split(' ')[0]}</h2>
      </div>

      <div className="contact-list">
        {user.email && (
          <div className="contact-row">
            <span className="icon-circle">
              <Mail size={16} />
            </span>
            <div>
              <div className="lbl">E-mail</div>
              <div className="val">{user.email}</div>
            </div>
          </div>
        )}
        <div className="contact-row">
          <span className="icon-circle">
            <MapPin size={16} />
          </span>
          <div>
            <div className="lbl">Onde</div>
            <div className="val">{user.city || user.address || '—'}</div>
          </div>
        </div>
      </div>

      {recRest && (
        <>
          <div className="section-title">
            <h2>Tem fogo no coração</h2>
            <span className="count-link">Ver favoritos</span>
          </div>
          <a
            className="mini-rest-card"
            href={`#/restaurants/${recRest.id}`}
            onClick={(e) => {
              e.preventDefault()
              navigate(`#/restaurants/${recRest.id}`)
            }}
          >
            <img className="thumb" src={recRest.image} alt={recRest.name} />
            <div>
              <div className="name">{recRest.name}</div>
              <div className="meta">{recRest.category} · {recRest.distance}</div>
              <div className="meta">★ {recRest.rating?.toFixed(1)} · {recRest.deliveryTime}</div>
              {recRest.freeDelivery && <div className="free">Entrega grátis</div>}
            </div>
            <ChevronRight />
          </a>
        </>
      )}

      {review && (
        <div className="review-card">
          <div className="head">
            <span className="stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} filled={i < review.stars} />
              ))}
            </span>
            <span className="date">{review.date}</span>
          </div>
          <p className="text">“{review.text}”</p>
        </div>
      )}

      {isSupabaseProfile && !review && (
        <div className="review-card" style={{ textAlign: 'center', color: 'var(--muted)', fontStyle: 'italic' }}>
          Ainda sem avaliações. Que tal ser o primeiro?
        </div>
      )}

      <p className="disclaimer">Dados ilustrativos</p>
    </>
  )
}