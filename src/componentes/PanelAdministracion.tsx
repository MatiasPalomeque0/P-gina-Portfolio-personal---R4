/**
 * Panel de administración local y remoto.
 * El modo demo solo usa localStorage; el modo remoto usa la sesión pública
 * autenticada y deja la autorización efectiva en las políticas RLS.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { PortfolioData } from '../servicios/servicioPortfolio'
import { guardarContenidoLocal, marcarCambiosLocales } from '../servicios/persistenciaPortfolio'
import { supabaseConfigured } from '../biblioteca/supabase'
import { cerrarSesionAdministrativa, iniciarSesionAdministrativa, obtenerUsuarioAdministrativo } from '../servicios/autenticacionSupabase'
import { eliminarRegistro, insertarRegistro, reemplazarTecnologiasProyecto, actualizarRegistro, listarRegistrosAdministrativos, listarTecnologias, listarTecnologiasProyecto, type ColeccionRemota } from '../servicios/administracionSupabase'
import { esUrlSegura } from '../utilidades/validarUrlSegura'

interface PanelAdministracionProps { data: PortfolioData; onClose: () => void; onRefresh: () => void }
type Coleccion = 'projects' | 'skills' | 'experiences' | 'achievements' | 'technologies'
const coleccionesRemotas: Record<Coleccion, ColeccionRemota> = { projects: 'proyectos', skills: 'habilidades', experiences: 'experiencias', achievements: 'logros', technologies: 'tecnologias' }

function etiquetaElemento(item: unknown): string { const r = item as Record<string, unknown>; return String(r.title ?? r.titulo ?? r.name ?? r.nombre ?? r.period ?? 'Elemento') }
function idElemento(item: unknown): number | null { const id = Object.entries(item as Record<string, unknown>).find(([clave]) => clave.startsWith('id_'))?.[1]; return typeof id === 'number' ? id : null }

export function PanelAdministracion({ data, onClose, onRefresh }: PanelAdministracionProps) {
  const [modo, setModo] = useState<'demo' | 'remoto'>('demo')
  const [demoActivo, setDemoActivo] = useState(false)
  const [datos, setDatos] = useState(data)
  const [coleccion, setColeccion] = useState<Coleccion>('projects')
  const [registrosRemotos, setRegistrosRemotos] = useState<unknown[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [urlRepositorio, setUrlRepositorio] = useState('')
  const [tecnologiasDisponibles, setTecnologiasDisponibles] = useState<Array<{ id_tecnologia: number; nombre: string }>>([])
  const [tecnologiasSeleccionadas, setTecnologiasSeleccionadas] = useState<string[]>([])
  const [publicado, setPublicado] = useState(true)
  const [indiceEdicion, setIndiceEdicion] = useState<number | null>(null)
  const [identificadorEdicionRemota, setIdentificadorEdicionRemota] = useState<number | null>(null)
  const [pendienteEliminar, setPendienteEliminar] = useState<unknown | null>(null)
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [cargando, setCargando] = useState(false)
  const panelActivo = modo === 'remoto' || demoActivo
  const elementos = useMemo(() => (modo === 'remoto' ? registrosRemotos : coleccion === 'technologies' ? [] : datos[coleccion]).filter((item) => JSON.stringify(item).toLowerCase().includes(busqueda.toLowerCase())), [datos, registrosRemotos, coleccion, busqueda, modo])

  useEffect(() => { void obtenerUsuarioAdministrativo().then((usuario) => { if (usuario) setModo('remoto') }) }, [])

  const cargarRemoto = useCallback(async () => {
    setCargando(true)
    try { setRegistrosRemotos(await listarRegistrosAdministrativos(coleccionesRemotas[coleccion])); setTecnologiasDisponibles((await listarTecnologias()).map((tecnologia) => ({ id_tecnologia: tecnologia.id_tecnologia, nombre: tecnologia.nombre }))) }
    catch (error) { setMensaje(error instanceof Error ? error.message : 'No se pudo consultar el contenido remoto.') }
    finally { setCargando(false) }
  }, [coleccion])
  useEffect(() => { if (modo !== 'remoto') return; const timer = window.setTimeout(() => void cargarRemoto(), 0); return () => window.clearTimeout(timer) }, [modo, cargarRemoto])
  const limpiarFormulario = () => { setIndiceEdicion(null); setIdentificadorEdicionRemota(null); setTitulo(''); setDescripcion(''); setUrlRepositorio(''); setTecnologiasSeleccionadas([]); setPublicado(true) }

  const guardarLocal = () => {
    if (coleccion === 'technologies') { setMensaje('Las tecnologías se administran únicamente mediante la sesión remota.'); return }
    const coleccionLocal = coleccion as Exclude<Coleccion, 'technologies'>
    const copia = structuredClone(datos) as PortfolioData
    if (!titulo.trim()) { setMensaje('El título es obligatorio.'); return }
    if (coleccion === 'projects' && urlRepositorio.trim() && !esUrlSegura(urlRepositorio)) { setMensaje('La URL debe utilizar HTTP o HTTPS.'); return }
    if (indiceEdicion === null) { const nuevos: Record<Exclude<Coleccion, 'technologies'>, unknown> = { projects: { title: titulo.trim(), description: descripcion.trim(), technologies: [], status: 'Prototipo', category: 'Proyecto', githubUrl: urlRepositorio.trim() || undefined }, skills: { name: titulo.trim(), category: 'General', description: descripcion.trim() }, experiences: { period: 'Actual', title: titulo.trim(), description: descripcion.trim() }, achievements: { title: titulo.trim(), description: descripcion.trim() } }; (copia[coleccionLocal] as unknown[]).push(nuevos[coleccionLocal]) }
    else { const elemento = copia[coleccionLocal][indiceEdicion] as unknown as Record<string, unknown>; if ('name' in elemento) elemento.name = titulo.trim(); else elemento.title = titulo.trim(); if ('description' in elemento || coleccionLocal !== 'skills') elemento.description = descripcion.trim(); if (coleccionLocal === 'projects') elemento.githubUrl = urlRepositorio.trim() || undefined }
    if (guardarContenidoLocal(copia)) { marcarCambiosLocales(); setDatos(copia); setMensaje('Cambio guardado localmente en el navegador.'); limpiarFormulario(); onRefresh() } else setMensaje('No se pudo guardar el cambio local.')
  }

  const guardarRemoto = async () => {
    if (!titulo.trim()) { setMensaje('El título es obligatorio.'); return }
    if (coleccion === 'projects' && urlRepositorio.trim() && !esUrlSegura(urlRepositorio)) { setMensaje('La URL debe utilizar HTTP o HTTPS.'); return }
    setCargando(true)
    try {
      const remoteCollection = coleccionesRemotas[coleccion]
      const registro: Record<string, unknown> = coleccion === 'projects' ? { titulo: titulo.trim(), descripcion_corta: descripcion.trim(), repositorio_url: urlRepositorio.trim() || null, estado: 'en_desarrollo', publicado, destacado: false, orden_visualizacion: 999 } : coleccion === 'skills' ? { nombre: titulo.trim(), categoria: 'General', icono: null, orden_visualizacion: 999, publicado } : coleccion === 'technologies' ? { nombre: titulo.trim(), categoria: 'General', icono: null } : coleccion === 'experiences' ? { titulo: titulo.trim(), descripcion: descripcion.trim(), periodo_academico: 'Actual', tipo: 'otra', publicado, orden_visualizacion: 999 } : { titulo: titulo.trim(), descripcion: descripcion.trim(), publicado }
      const registroRemoto = identificadorEdicionRemota === null ? null : registrosRemotos.find((elemento) => idElemento(elemento) === identificadorEdicionRemota)
      const columnaIdentificador = registroRemoto ? Object.keys(registroRemoto as object).find((clave) => clave.startsWith('id_')) ?? 'id_proyecto' : null
      const actual = registroRemoto && columnaIdentificador ? await actualizarRegistro(remoteCollection, columnaIdentificador, identificadorEdicionRemota as number, registro) : await insertarRegistro(remoteCollection, registro)
      if (coleccion === 'projects' && idElemento(actual)) await reemplazarTecnologiasProyecto(idElemento(actual) as number, tecnologiasSeleccionadas.map(Number))
      setMensaje('Cambio remoto confirmado por Supabase y RLS.'); limpiarFormulario(); await cargarRemoto(); onRefresh()
    } catch (error) { setMensaje(error instanceof Error ? error.message : 'No se pudo guardar el cambio remoto.') }
    finally { setCargando(false) }
  }

  const eliminar = async (elemento: unknown) => {
    setCargando(true)
    try {
      if (modo === 'remoto') { const id = idElemento(elemento); const columna = Object.keys(elemento as object).find((clave) => clave.startsWith('id_')); if (!id || !columna) throw new Error('El registro remoto no tiene un identificador válido.'); await eliminarRegistro(coleccionesRemotas[coleccion], columna, id); setMensaje('Eliminación remota confirmada por Supabase y RLS.'); await cargarRemoto(); onRefresh() }
      else if (coleccion !== 'technologies') { const coleccionLocal = coleccion as Exclude<Coleccion, 'technologies'>; const indice = datos[coleccionLocal].findIndex((actual) => JSON.stringify(actual) === JSON.stringify(elemento)); const copia = structuredClone(datos); if (indice >= 0) copia[coleccionLocal].splice(indice, 1); if (guardarContenidoLocal(copia)) { marcarCambiosLocales(); setDatos(copia); setMensaje('Eliminado únicamente del navegador.'); onRefresh() } }
    } catch (error) { setMensaje(error instanceof Error ? error.message : 'No se pudo eliminar el registro.') }
    finally { setPendienteEliminar(null); setCargando(false) }
  }

  const iniciarRemoto = async (event: FormEvent) => { event.preventDefault(); setCargando(true); try { await iniciarSesionAdministrativa(correo, contrasena); setModo('remoto'); setContrasena(''); setMensaje('Sesión remota iniciada. La autorización la determina RLS.') } catch (error) { setMensaje(error instanceof Error ? error.message : 'No se pudo iniciar sesión.') } finally { setCargando(false) } }
  const cerrarSesion = async () => { if (modo === 'remoto') await cerrarSesionAdministrativa(); setModo('demo'); setDemoActivo(false); setMensaje('Sesión remota cerrada.') }

  return <dialog className="admin-dialog" open aria-labelledby="admin-title"><div className="admin-panel"><div className="admin-panel-header"><div><p className="card-kicker">Administración</p><h2 id="admin-title">Contenido del portfolio</h2></div><button className="button button-secondary" onClick={onClose}>Cerrar</button></div>
    {!panelActivo ? <div className="admin-demo-warning"><p><strong>Modo demostración local.</strong> Los cambios se guardan solo en este navegador y no se envían a Supabase.</p><button className="button button-primary" onClick={() => setDemoActivo(true)}>Ingresar a la demo</button>{supabaseConfigured && <form className="admin-remote-login" onSubmit={iniciarRemoto}><h3>Administración remota</h3><label>Correo<input type="email" value={correo} onChange={(event) => setCorreo(event.target.value)} required /></label><label>Contraseña<input type="password" value={contrasena} onChange={(event) => setContrasena(event.target.value)} required autoComplete="current-password" /></label><button className="button button-secondary" type="submit" disabled={cargando}>Iniciar sesión remota</button></form>}{mensaje && <p role="alert" className="form-feedback">{mensaje}</p>}</div> : <><div className="admin-toolbar"><label>Sección<select value={coleccion} onChange={(event) => { setColeccion(event.target.value as Coleccion); limpiarFormulario() }}><option value="projects">Proyectos</option><option value="technologies">Tecnologías</option><option value="skills">Habilidades</option><option value="experiences">Experiencia</option><option value="achievements">Logros</option></select></label><label>Buscar<input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Filtrar contenido" /></label><button className="button button-secondary" onClick={() => modo === 'remoto' ? void cerrarSesion() : setDemoActivo(false)}>{modo === 'remoto' ? 'Cerrar sesión remota' : 'Salir de la demo'}</button></div><div className="admin-editor"><label>Título<input value={titulo} onChange={(event) => setTitulo(event.target.value)} maxLength={100} /></label><label>Descripción<textarea value={descripcion} onChange={(event) => setDescripcion(event.target.value)} maxLength={500} /></label>{coleccion === 'projects' && <><label>Repositorio HTTPS<input value={urlRepositorio} onChange={(event) => setUrlRepositorio(event.target.value)} placeholder="Opcional" /></label>{modo === 'remoto' && <label>Tecnologías<select multiple value={tecnologiasSeleccionadas} onChange={(event) => setTecnologiasSeleccionadas(Array.from(event.target.selectedOptions, (option) => option.value))}>{tecnologiasDisponibles.map((tecnologia) => <option key={tecnologia.id_tecnologia} value={tecnologia.id_tecnologia}>{tecnologia.nombre}</option>)}</select></label>}</>}{modo === 'remoto' && <label className="admin-check"><input type="checkbox" checked={publicado} onChange={(event) => setPublicado(event.target.checked)} /> Publicar contenido</label>}<button className="button button-primary" onClick={() => void (modo === 'remoto' ? guardarRemoto() : guardarLocal())} disabled={cargando}>{modo === 'remoto' ? (identificadorEdicionRemota === null ? 'Agregar remoto' : 'Guardar cambios remotos') : (indiceEdicion === null ? 'Agregar' : 'Guardar cambios locales')}</button></div><ul className="admin-list">{elementos.map((item, indice) => <li key={`${modo}-${coleccion}-${idElemento(item) ?? indice}`}><span>{etiquetaElemento(item)}</span><div><button className="button button-secondary" onClick={async () => { const registro = item as Record<string, unknown>; if (modo === 'remoto') { setIdentificadorEdicionRemota(idElemento(item)); setIndiceEdicion(null) } else setIndiceEdicion(indice); setTitulo(etiquetaElemento(item)); setDescripcion(String(registro.description ?? registro.descripcion_corta ?? registro.descripcion ?? '')); setUrlRepositorio(String(registro.githubUrl ?? registro.repositorio_url ?? '')); setPublicado(Boolean(registro.publicado ?? true)); if (modo === 'remoto' && coleccion === 'projects' && idElemento(item)) setTecnologiasSeleccionadas((await listarTecnologiasProyecto(idElemento(item) as number)).map(String)) }}>Editar</button><button className="button button-danger" onClick={() => setPendienteEliminar(item)}>Eliminar</button></div></li>)}</ul>{pendienteEliminar && <div className="admin-confirm" role="alertdialog" aria-label="Confirmar eliminación"><p>¿Eliminar «{etiquetaElemento(pendienteEliminar)}»?</p><button className="button button-danger" onClick={() => void eliminar(pendienteEliminar)}>Confirmar eliminación</button><button className="button button-secondary" onClick={() => setPendienteEliminar(null)}>Cancelar</button></div>}{cargando && <p role="status">Procesando…</p>}{mensaje && <p role="alert" className="form-feedback">{mensaje}</p>}</>}</div></dialog>
}

