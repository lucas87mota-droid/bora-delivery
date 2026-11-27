// Cliente Supabase (browser + server safe)
// Lê URL e anon key das env vars NEXT_PUBLIC_*.

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

let cached: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (cached) return cached
  if (!SUPABASE_URL || !SUPABASE_ANON || SUPABASE_ANON === 'PASTE_YOUR_ANON_KEY_HERE') {
    // Cliente desabilitado até o usuário configurar as env vars.
    // Os componentes de auth exibem uma mensagem explicativa.
    console.warn('[bora.] Supabase não configurado — defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env')
  }
  cached = createClient(SUPABASE_URL, SUPABASE_ANON, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
  return cached
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON &&
      SUPABASE_ANON !== 'PASTE_YOUR_ANON_KEY_HERE',
  )
}
