/**
 * Operaciones administrativas remotas del portfolio.
 *
 * Todas las escrituras se ejecutan con la sesión pública autenticada del
 * usuario actual. La autorización real queda en las políticas RLS; este
 * módulo nunca contiene claves privilegiadas ni intenta elevar permisos.
 */
import { supabase } from '../biblioteca/supabase'
import type { Database } from '../tipos/database'
import { IDENTIFICADOR_ADMINISTRADOR } from './autenticacionSupabase'

type ColeccionRemota = 'proyectos' | 'tecnologias' | 'proyecto_tecnologia' | 'habilidades' | 'experiencias' | 'logros'
type Cliente = NonNullable<typeof supabase>

function cliente(): Cliente {
  if (!supabase) throw new Error('Supabase no está configurado.')
  return supabase
}

function errorRemoto(error: { message: string } | null, operacion: string): never | void {
  if (error) throw new Error(`No se pudo ${operacion}: ${error.message}`)
}

export async function obtenerUsuarioAdministrativo() {
  const actual = cliente()
  const { data, error } = await actual.auth.getUser()
  if (error || !data.user) throw new Error('La sesión administrativa no es válida.')
  if (data.user.id !== IDENTIFICADOR_ADMINISTRADOR) throw new Error('La cuenta autenticada no tiene permisos administrativos.')
  return data.user
}

export async function insertarRegistro(coleccion: ColeccionRemota, registro: Record<string, unknown>) {
  const resultado = await cliente().from(coleccion).insert(registro as never).select().single()
  errorRemoto(resultado.error, 'crear el registro remoto')
  return resultado.data
}

export async function actualizarRegistro(coleccion: ColeccionRemota, columnaId: string, id: number, cambios: Record<string, unknown>) {
  const resultado = await cliente().from(coleccion).update(cambios as never).eq(columnaId, id).select().single()
  errorRemoto(resultado.error, 'actualizar el registro remoto')
  return resultado.data
}

export async function eliminarRegistro(coleccion: ColeccionRemota, columnaId: string, id: number) {
  const resultado = await cliente().from(coleccion).delete().eq(columnaId, id)
  errorRemoto(resultado.error, 'eliminar el registro remoto')
}

export async function listarTecnologias() {
  const resultado = await cliente().from('tecnologias').select('*').order('nombre')
  errorRemoto(resultado.error, 'consultar las tecnologías remotas')
  return resultado.data ?? []
}

export async function listarTecnologiasProyecto(idProyecto: number) {
  const resultado = await cliente().from('proyecto_tecnologia').select('id_tecnologia').eq('id_proyecto', idProyecto)
  errorRemoto(resultado.error, 'consultar las tecnologías del proyecto')
  return (resultado.data ?? []).map((fila) => fila.id_tecnologia)
}

export async function listarRegistrosAdministrativos(coleccion: ColeccionRemota) {
  const resultado = await cliente().from(coleccion).select('*')
  errorRemoto(resultado.error, 'consultar los registros remotos')
  return resultado.data ?? []
}

export async function reemplazarTecnologiasProyecto(idProyecto: number, idsTecnologias: number[]) {
  const actual = cliente()
  const borrado = await actual.from('proyecto_tecnologia').delete().eq('id_proyecto', idProyecto)
  errorRemoto(borrado.error, 'actualizar las relaciones del proyecto')
  if (!idsTecnologias.length) return
  const filas: Database['public']['Tables']['proyecto_tecnologia']['Insert'][] = idsTecnologias.map((id_tecnologia) => ({ id_proyecto: idProyecto, id_tecnologia }))
  const insertado = await actual.from('proyecto_tecnologia').insert(filas)
  errorRemoto(insertado.error, 'guardar las relaciones del proyecto')
}

export type { ColeccionRemota }
