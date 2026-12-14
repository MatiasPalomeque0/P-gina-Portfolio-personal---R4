/**
 * Adaptador de autenticación administrativa para Supabase Auth.
 * El módulo no crea usuarios ni ejecuta cambios remotos; expone únicamente
 * operaciones que el panel podrá habilitar cuando exista una sesión válida.
 */
import { supabase } from '../biblioteca/supabase'

export async function iniciarSesionAdministrativa(email: string, password: string) {
  if (!supabase) throw new Error('La administración remota no está configurada.')
  const resultado = await supabase.auth.signInWithPassword({ email, password })
  if (resultado.error) throw new Error('No se pudo iniciar la sesión administrativa.')
  return resultado.data.session
}

export async function cerrarSesionAdministrativa(): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error('No se pudo cerrar la sesión administrativa.')
}

export async function recuperarSesionAdministrativa() {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) throw new Error('No se pudo recuperar la sesión administrativa.')
  return data.session
}














