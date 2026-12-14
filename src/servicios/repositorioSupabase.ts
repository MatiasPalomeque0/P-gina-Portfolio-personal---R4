/** Acceso de solo lectura a las colecciones públicas de Supabase. */
import { supabase } from '../biblioteca/supabase'
import { projects as proyectosSemilla } from '../datos/datosPortfolio'
import type { Achievement, Experience, Project, Skill } from '../tipos/portfolio'
import type { Database } from '../tipos/database'

type ProyectoFila = Database['public']['Tables']['proyectos']['Row']
type TecnologiaFila = Database['public']['Tables']['tecnologias']['Row']
type RelacionTecnologia = { id_tecnologia: number; tecnologias: TecnologiaFila | TecnologiaFila[] | null }
type ProyectoConTecnologias = ProyectoFila & { proyecto_tecnologia: RelacionTecnologia[] | null }
const categorias = new Map(proyectosSemilla.map((proyecto) => [proyecto.title, proyecto.category]))

function errorConsulta(recurso: string, mensaje: string): never { throw new Error(`No se pudieron cargar ${recurso} desde Supabase: ${mensaje}`) }
function estadoProyecto(estado: ProyectoFila['estado']): Project['status'] {
  if (estado === 'finalizado') return 'Terminado'
  if (estado === 'en_desarrollo') return 'En desarrollo'
  if (estado === 'planificado') return 'Planificado'
  return 'Mantenimiento'
}
function tecnologiaDe(relacion: RelacionTecnologia) { return Array.isArray(relacion.tecnologias) ? relacion.tecnologias[0] ?? null : relacion.tecnologias }
function exigirCliente() { if (!supabase) throw new Error('Supabase no está configurado.'); return supabase }

/**
 * Suscribe cambios de las tablas públicas sin usar el payload del evento.
 * Cada evento solo invalida la caché; la nueva lectura vuelve a pasar por
 * RLS y por el filtro `publicado = true`, evitando exponer borradores.
 */
export function suscribirCambiosPortfolio(onChange: () => void): () => void {
  const cliente = supabase
  if (!cliente) return () => undefined
  const canal = cliente.channel('portfolio-publico-r4')
  let temporizador: ReturnType<typeof setTimeout> | undefined
  const notificarCambio = () => {
    if (temporizador) clearTimeout(temporizador)
    temporizador = setTimeout(() => {
      temporizador = undefined
      onChange()
    }, 100)
  }
  const tablas = ['proyectos', 'tecnologias', 'proyecto_tecnologia', 'habilidades', 'experiencias', 'logros'] as const
  tablas.forEach((table) => {
    canal.on('postgres_changes', { event: '*', schema: 'public', table }, notificarCambio)
  })
  canal.subscribe()
  return () => {
    if (temporizador) clearTimeout(temporizador)
    void cliente.removeChannel(canal)
  }
}

export async function obtenerProyectos(): Promise<Project[]> {
  const cliente = exigirCliente()
  const { data, error } = await cliente.from('proyectos').select('id_proyecto,codigo,titulo,descripcion_corta,imagen_url,repositorio_url,demo_url,fecha,estado,destacado,orden_visualizacion,proyecto_tecnologia (id_tecnologia,tecnologias (id_tecnologia,nombre,categoria,icono))').eq('publicado', true).order('orden_visualizacion').order('id_proyecto')
  if (error) errorConsulta('los proyectos', error.message)
  return ((data ?? []) as unknown as ProyectoConTecnologias[]).map((proyecto) => ({ title: proyecto.titulo, description: proyecto.descripcion_corta, technologies: (proyecto.proyecto_tecnologia ?? []).map(tecnologiaDe).filter((tecnologia): tecnologia is TecnologiaFila => tecnologia !== null).map((tecnologia) => tecnologia.nombre), status: estadoProyecto(proyecto.estado), category: categorias.get(proyecto.titulo), githubUrl: proyecto.repositorio_url ?? undefined, demoUrl: proyecto.demo_url ?? undefined, imageUrl: proyecto.imagen_url ?? undefined }))
}

export async function obtenerHabilidades(): Promise<Skill[]> {
  const cliente = exigirCliente(); const { data, error } = await cliente.from('habilidades').select('nombre,categoria,icono,orden_visualizacion').eq('publicado', true).order('orden_visualizacion').order('id_habilidad')
  if (error) errorConsulta('las habilidades', error.message)
  return (data ?? []).map((habilidad) => ({ name: habilidad.nombre, category: habilidad.categoria, icon: habilidad.icono ?? undefined }))
}

export async function obtenerExperiencias(): Promise<Experience[]> {
  const cliente = exigirCliente(); const { data, error } = await cliente.from('experiencias').select('titulo,institucion,descripcion,fecha_inicio,fecha_fin,periodo_academico,orden_visualizacion').eq('publicado', true).order('orden_visualizacion').order('id_experiencia')
  if (error) errorConsulta('las experiencias', error.message)
  return (data ?? []).map((experiencia) => ({ period: experiencia.periodo_academico ?? '', title: experiencia.titulo, organization: experiencia.institucion ?? undefined, description: experiencia.descripcion }))
}

export async function obtenerLogros(): Promise<Achievement[]> {
  const cliente = exigirCliente(); const { data, error } = await cliente.from('logros').select('titulo,descripcion,periodo_academico,id_logro').eq('publicado', true).order('id_logro')
  if (error) errorConsulta('los logros', error.message)
  return (data ?? []).map((logro) => ({ title: logro.titulo, description: logro.descripcion ?? undefined, period: logro.periodo_academico ?? undefined }))
}
