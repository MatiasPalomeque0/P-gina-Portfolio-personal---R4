/**
 * Adaptador de autenticación administrativa para Supabase Auth.
 * La autorización de las operaciones queda en RLS. El módulo solo administra
 * la sesión y comprueba que corresponda al identificador administrativo que
 * ya está autorizado por las políticas remotas administrador_r4.
 */
import { supabase } from '../biblioteca/supabase'

export const IDENTIFICADOR_ADMINISTRADOR = '06164c9e-427a-4a8d-b06e-c2d2f4460f93'

export async function iniciarSesionAdministrativa(email: string, password: string) {
  if (!supabase) throw new Error('La administración remota no está configurada.')
  const resultado = await supabase.auth.signInWithPassword({ email, password })
  if (resultado.error) throw new Error('No se pudo iniciar la sesión administrativa.')
  if (resultado.data.user?.id !== IDENTIFICADOR_ADMINISTRADOR) {
    await supabase.auth.signOut()
    throw new Error('La cuenta no tiene permisos administrativos.')
  }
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

export async function obtenerUsuarioAdministrativo() {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null
  return data.user.id === IDENTIFICADOR_ADMINISTRADOR ? data.user : null
}














