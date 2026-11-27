'use client'

import { useEffect, useMemo, useState } from 'react'
import { fetchUsers } from '@/lib/api'
import type { User } from '@/lib/types'
import { navigate } from '@/lib/router'
import { useApi } from '@/components/bora/use-api'
import { useAuth } from '@/components/providers/auth-provider'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import { Search, Sliders, ChevronRight, Heart } from '@/components/bora/icons'
import { FallbackBanner, LoadingState, ListSkeleton, ErrorState } from '@/components/bora/shared'

export function UsersList() {
  const { data, isLoading, isError, error } = useApi('users', fetchUsers)
  const { user: currentUser } = useAuth()
  const [supabaseProfiles, setSupabaseProfiles] = useState<User[]>([])
  const [configured] = useState(isSupabaseConfigured())

  useEffect(() => {
    if (!configured) return
    let active = true
    const supabase = getSupabase()
    supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data: rows, error: err }) => {
        if (!active) return
        if (err) {
          console.error('[bora.] Erro ao buscar profiles:', err.message)
          return
        }
        if (!rows) return
        const profiles: User[] = rows.map((p: { id: string; display_name: string; created_at?: string }) => ({
          id: p.id,
          name: p.display_name,
          city: 'Cadastrado no bora.',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(p.display_name)}&background=e03c31&color=fff&bold=true`,
          role: 'Cliente',
          bio: 'Membro da comunidade bora. — cadastrado pelo app.',
          tags: [],
          stats: {
            favorites: 0,
            reviews: 0,
            since: p.created_at ? new Date(p.created_at).getFullYear().toString() : '2026',
          },
          taste: 'Novo por aqui',
          neighborhood: 'Brasil',
          favoriteCount: 0,
        }))
        if (active) setSupabaseProfiles(profiles)
      })
    return () => {
      active = false
    }
  }, [configured])

  const [query, setQuery] = useState('')
  const fallbackList: User[] = data?.data ?? []
  const allUsers = useMemo(() => {
    return [...supabaseProfiles, ...fallbackList]
  }, [supabaseProfiles, fallbackList])

  const filtered = useMemo(() => {
    return allUsers.filter((u) => {
      const q = query.toLowerCase().trim()
      if (!q) return true
      return (
        u.name.toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.taste || '').toLowerCase().includes(q) ||
        (u.neighborhood || '').toLowerCase().includes(q)
      )
    })
  }, [allUsers, query])

  const registeredCount = supabaseProfiles.length

  return (
    <>
      {data?.fallback && <FallbackBanner />}

      <p className="eyebrow">Comunidade bora.</p>
      <h1 className="page-title">Gente que ama comer bem.</h1>
      <p className="page-subtitle">Novos perfis, boas dicas e sabores em comum.</p>

      <div className="search">
        <Search />
        <input
          type="search"
          placeholder="Buscar uma pessoa"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Sliders />
      </div>

      <div className="banner-pink">
        <span className="icon-circle">
          <Heart filled size={22} />
        </span>
        <div>
          <h3>Comida boa conecta.</h3>
          <p>Inspirar-nos nos favoritos de quem também tem bom gosto.</p>
        </div>
      </div>

      <div className="section-title">
        <h2>Nossa comunidade</h2>
        <span className="count-link">
          {registeredCount > 0
            ? `${registeredCount} cadastrados · ${allUsers.length} no total`
            : `${filtered.length} pessoas`}
        </span>
      </div>

      {isLoading ? (
        <ListSkeleton count={4} />
      ) : isError ? (
        <ErrorState message={error instanceof Error ? error.message : 'Erro ao carregar'} />
      ) : filtered.length === 0 ? (
        <LoadingState label="Ninguém encontrado." />
      ) : (
        <div className="list-card">
          {filtered.map((u) => (
            <UserRow key={u.id} user={u} isMe={currentUser?.id === u.id} />
          ))}
        </div>
      )}

      <p className="disclaimer">Dados ilustrativos + usuários cadastrados no app</p>
    </>
  )
}

function UserRow({ user, isMe }: { user: User; isMe: boolean }) {
  return (
    <a
      className="list-row"
      href={`#/users/${user.id}`}
      onClick={(e) => {
        e.preventDefault()
        navigate(`#/users/${user.id}`)
      }}
    >
      <img className="avatar" src={user.avatar} alt={user.name} />
      <div className="info">
        <div className="name">
          {user.name} {isMe && <span style={{ fontSize: 10, color: 'var(--coral)', fontWeight: 700, marginLeft: 4 }}>(você)</span>}
        </div>
        <div className="meta">
          {user.neighborhood} · {user.favoriteCount ?? 0} favoritos
        </div>
        <div className="taste">{user.taste}</div>
      </div>
      <ChevronRight />
    </a>
  )
}