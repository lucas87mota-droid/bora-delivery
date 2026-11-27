'use client'

import { useEffect, useState } from 'react'

// Hook simples de fetch com cache em memória (evita refetch ao navegar).
const cache = new Map<string, unknown>()

interface UseApiResult<T> {
  data: T | undefined
  isLoading: boolean
  isError: boolean
  error: unknown
}

export function useApi<T>(key: string, fetcher: () => Promise<T>): UseApiResult<T> {
  // Lazy initializer: se já tem no cache, começa com data; senao, carregando.
  const [state, setState] = useState<UseApiResult<T>>(() => {
    if (cache.has(key)) {
      return { data: cache.get(key) as T, isLoading: false, isError: false, error: undefined }
    }
    return { data: undefined, isLoading: true, isError: false, error: undefined }
  })

  useEffect(() => {
    let active = true
    // Sempre chama o fetcher. Se tiver no cache, ele resolve rápido;
    // setState só dentro de .then()/.catch() (permitido pelo lint).
    fetcher()
      .then((data) => {
        if (!active) return
        cache.set(key, data)
        setState({ data, isLoading: false, isError: false, error: undefined })
      })
      .catch((error) => {
        if (!active) return
        setState({ data: undefined, isLoading: false, isError: true, error })
      })
    return () => {
      active = false
    }
  }, [key])

  return state
}
