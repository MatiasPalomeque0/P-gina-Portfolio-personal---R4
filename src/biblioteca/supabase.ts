import { createClient } from '@supabase/supabase-js'
import type { Database } from '../tipos/database'

function getEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY' | 'VITE_SUPABASE_ANON_KEY') {
  const value = import.meta.env[name]?.trim()
  return value || null
}

const supabaseUrl = getEnv('VITE_SUPABASE_URL')
// Vercel puede conservar el nombre histórico ANON_KEY; ambas variables son
// claves públicas válidas. Las claves privilegiadas no se leen desde el cliente.
const supabasePublishableKey = getEnv('VITE_SUPABASE_PUBLISHABLE_KEY') ?? getEnv('VITE_SUPABASE_ANON_KEY')

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

let clienteSupabase: ReturnType<typeof createClient<Database>> | null = null

if (supabaseConfigured && supabaseUrl && supabasePublishableKey) {
  try {
    new URL(supabaseUrl)
    clienteSupabase = createClient<Database>(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  } catch {
    clienteSupabase = null
  }
}

export const supabase = clienteSupabase














