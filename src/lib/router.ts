'use client'

import { useEffect, useState } from 'react'

export interface Route {
  entity: string
  id: number | string | null
}

function parseHash(): Route {
  if (typeof window === 'undefined') return { entity: 'restaurants', id: null }
  const raw = window.location.hash.replace(/^#\/?/, '')
  const parts = raw.split('/').filter(Boolean)
  const rawId = parts[1]
  let id: number | string | null = null
  if (rawId) {
    if (/^\d+$/.test(rawId)) {
      id = Number(rawId)
    } else {
      id = rawId
    }
  }
  return {
    entity: parts[0] || 'restaurants',
    id,
  }
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash())

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/restaurants'
    }
    const onChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export function navigate(hash: string) {
  window.location.hash = hash
}