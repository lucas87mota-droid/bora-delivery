'use client'

import { useState } from 'react'
import { useAuth } from '@/components/providers/auth-provider'
import { navigate } from '@/lib/router'
import { ArrowLeft } from '@/components/bora/icons'

interface LoginProps {
  next?: string
}

export function Login({ next }: LoginProps) {
  const { signIn, configured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await signIn(email, password)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    navigate(next ? `#${next}` : '#/restaurants')
  }

  return (
    <>
      <div className="detail-navbar">
        <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
          <ArrowLeft size={18} />
        </button>
        <div className="nav-title">Entrar</div>
        <div style={{ width: 36 }} />
      </div>

      <p className="eyebrow">Bora voltar</p>
      <h1 className="page-title">Entrar na bora.</h1>
      <p className="page-subtitle">Use seu e-mail e senha cadastrados.</p>

      {!configured && (
        <div className="fallback-banner">
          <strong>Supabase não configurado.</strong>{' '}
          <span>
            Adicione <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> no <code>.env</code> para habilitar
            o login real.
          </span>
        </div>
      )}

      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            placeholder="voce@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={!configured}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Senha</label>
          <input
            id="password"
            type="password"
            placeholder="••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={!configured}
          />
        </div>
        {error && <span className="field-error">{error}</span>}
        <button type="submit" className="btn-block" disabled={loading || !configured}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>

      <div className="auth-divider">ou</div>

      <button
        className="btn-secondary"
        onClick={() => navigate(`#/signup${next ? `?next=${next}` : ''}`)}
      >
        Criar conta nova
      </button>
    </>
  )
}

export function Signup({ next }: LoginProps) {
  const { signUp, configured } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await signUp(email, password, displayName)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setDone(true)
    setTimeout(() => {
      navigate(next ? `#${next}` : '#/restaurants')
    }, 1500)
  }

  return (
    <>
      <div className="detail-navbar">
        <button className="icon-button" aria-label="Voltar" onClick={() => window.history.back()}>
          <ArrowLeft size={18} />
        </button>
        <div className="nav-title">Criar conta</div>
        <div style={{ width: 36 }} />
      </div>

      <p className="eyebrow">Bora começar</p>
      <h1 className="page-title">Criar sua conta.</h1>
      <p className="page-subtitle">Leva menos de um minuto.</p>

      {!configured && (
        <div className="fallback-banner">
          <strong>Supabase não configurado.</strong>{' '}
          <span>
            Adicione <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> no <code>.env</code> para habilitar
            o cadastro real.
          </span>
        </div>
      )}

      {done ? (
        <div className="auth-card">
          <div className="state">
            <strong>Conta criada!</strong>
            <p style={{ marginTop: 8 }}>Redirecionando…</p>
          </div>
        </div>
      ) : (
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Nome</label>
            <input
              id="name"
              type="text"
              placeholder="Seu nome"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              disabled={!configured}
            />
          </div>
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              placeholder="voce@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={!configured}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              placeholder="mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={!configured}
            />
          </div>
          {error && <span className="field-error">{error}</span>}
          <button type="submit" className="btn-block" disabled={loading || !configured}>
            {loading ? 'Criando…' : 'Criar conta'}
          </button>
        </form>
      )}

      <div className="auth-divider">ou</div>

      <button className="btn-secondary" onClick={() => navigate(`#/login${next ? `?next=${next}` : ''}`)}>
        Já tenho conta
      </button>
    </>
  )
}
