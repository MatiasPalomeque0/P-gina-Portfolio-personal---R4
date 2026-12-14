/** Panel local de demostración para editar el contenido cacheado del portfolio. */
import { useMemo, useState } from 'react'
import type { PortfolioData } from '../servicios/servicioPortfolio'
import { guardarContenidoLocal, marcarCambiosLocales } from '../servicios/persistenciaPortfolio'
import { supabaseConfigured } from '../biblioteca/supabase'
import { iniciarSesionAdministrativa, cerrarSesionAdministrativa } from '../servicios/autenticacionSupabase'
import { esUrlSegura } from '../utilidades/validarUrlSegura'

interface PanelAdministracionProps { data: PortfolioData; onClose: () => void; onRefresh: () => void }
type Coleccion = 'projects' | 'skills' | 'experiences' | 'achievements'

function etiquetaElemento(item: unknown): string {
  const registro = item as Record<string, unknown>
  return String(registro.title ?? registro.name ?? registro.period ?? 'Elemento')
}

export function PanelAdministracion({ data, onClose, onRefresh }: PanelAdministracionProps) {
  const [autorizado, setAutorizado] = useState(false)
  const [datos, setDatos] = useState(data)
  const [coleccion, setColeccion] = useState<Coleccion>('projects')
  const [busqueda, setBusqueda] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [urlRepositorio, setUrlRepositorio] = useState('')
  const [indiceEdicion, setIndiceEdicion] = useState<number | null>(null)
  const [pendienteEliminar, setPendienteEliminar] = useState<PortfolioData[Coleccion][number] | null>(null)
  const [sesionRemota, setSesionRemota] = useState(false)
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const elementos = useMemo(() => datos[coleccion].filter((item) => JSON.stringify(item).toLowerCase().includes(busqueda.toLowerCase())), [datos, coleccion, busqueda])

  const eliminar = (elemento: PortfolioData[Coleccion][number]) => {
    const indiceOriginal = datos[coleccion].findIndex((actual) => JSON.stringify(actual) === JSON.stringify(elemento))
    if (indiceOriginal < 0) return
    const copia = structuredClone(datos)
    copia[coleccion].splice(indiceOriginal, 1)
    if (guardarContenidoLocal(copia)) { marcarCambiosLocales(); setDatos(copia); setMensaje('Cambio guardado localmente.'); onRefresh() } else setMensaje('No se pudo guardar el cambio local.')
    setPendienteEliminar(null)
  }

  const guardar = () => {
    const copia = structuredClone(datos) as PortfolioData
    if (!titulo.trim()) { setMensaje('El título es obligatorio.'); return }
    if (coleccion === 'projects' && urlRepositorio.trim() && !esUrlSegura(urlRepositorio)) { setMensaje('La URL debe utilizar HTTP o HTTPS.'); return }
    if (indiceEdicion === null) {
      const nuevos: Record<Coleccion, unknown> = {
        projects: { title: titulo.trim(), description: descripcion.trim(), technologies: [], status: 'Prototipo', category: 'Proyecto', githubUrl: urlRepositorio.trim() || undefined },
        skills: { name: titulo.trim(), category: 'General', description: descripcion.trim() },
        experiences: { period: 'Actual', title: titulo.trim(), description: descripcion.trim() },
        achievements: { title: titulo.trim(), description: descripcion.trim() },
      }
      ;(copia[coleccion] as unknown[]).push(nuevos[coleccion])
    } else {
      const elemento = copia[coleccion][indiceEdicion] as unknown as Record<string, unknown>
      if ('name' in elemento) elemento.name = titulo.trim()
      else elemento.title = titulo.trim()
      if ('description' in elemento || coleccion !== 'skills') elemento.description = descripcion.trim()
      if (coleccion === 'projects') elemento.githubUrl = urlRepositorio.trim() || undefined
    }
    if (guardarContenidoLocal(copia)) { marcarCambiosLocales(); setDatos(copia); setMensaje('Cambio guardado localmente.'); setIndiceEdicion(null); setTitulo(''); setDescripcion(''); setUrlRepositorio(''); onRefresh() } else setMensaje('No se pudo guardar el cambio local.')
  }

  return (
    <dialog className="admin-dialog" open aria-labelledby="admin-title">
      <div className="admin-panel">
        <div className="admin-panel-header"><div><p className="card-kicker">Administración</p><h2 id="admin-title">Contenido del portfolio</h2></div><button className="button button-secondary" onClick={onClose}>Cerrar</button></div>
        {!autorizado && !sesionRemota ? (
          <div className="admin-demo-warning"><p><strong>Modo demostración local.</strong> Este panel no es un sistema de autenticación ni protege datos de producción.</p><button className="button button-primary" onClick={() => setAutorizado(true)}>Ingresar a la demo</button>{supabaseConfigured && <form className="admin-remote-login" onSubmit={(event) => { event.preventDefault(); void iniciarSesionAdministrativa(correo, contrasena).then(() => { setSesionRemota(true); setMensaje('Sesión remota iniciada; los permisos los determina RLS.') }).catch((error: unknown) => setMensaje(error instanceof Error ? error.message : 'No se pudo iniciar sesión.')) }}><h3>Administración remota</h3><label>Correo<input type="email" value={correo} onChange={(event) => setCorreo(event.target.value)} required /></label><label>Contraseña<input type="password" value={contrasena} onChange={(event) => setContrasena(event.target.value)} required /></label><button className="button button-secondary" type="submit">Iniciar sesión remota</button></form>}{mensaje && <p role="alert" className="form-feedback">{mensaje}</p>}</div>
        ) : (
          <>
            <div className="admin-toolbar"><label>Sección<select value={coleccion} onChange={(event) => setColeccion(event.target.value as Coleccion)}><option value="projects">Proyectos</option><option value="skills">Habilidades</option><option value="experiences">Experiencia</option><option value="achievements">Logros</option></select></label><label>Buscar<input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Filtrar contenido" /></label><button className="button button-secondary" onClick={() => { if (sesionRemota) void cerrarSesionAdministrativa(); setAutorizado(false); setSesionRemota(false); setMensaje('Sesión cerrada.') }}>Cerrar sesión</button></div>
            <div className="admin-editor"><label>Título<input value={titulo} onChange={(event) => setTitulo(event.target.value)} maxLength={100} /></label><label>Descripción<textarea value={descripcion} onChange={(event) => setDescripcion(event.target.value)} maxLength={500} /></label>{coleccion === 'projects' && <label>Repositorio HTTPS<input value={urlRepositorio} onChange={(event) => setUrlRepositorio(event.target.value)} placeholder="Opcional" /></label>}<button className="button button-primary" onClick={guardar}>{indiceEdicion === null ? 'Agregar' : 'Guardar cambios'}</button></div>
            <ul className="admin-list">{elementos.map((item, indice) => <li key={`${coleccion}-${indice}`}><span>{etiquetaElemento(item)}</span><div><button className="button button-secondary" onClick={() => { const registro = item as unknown as Record<string, unknown>; setIndiceEdicion(datos[coleccion].findIndex((actual) => JSON.stringify(actual) === JSON.stringify(item))); setTitulo(etiquetaElemento(item)); setDescripcion(String(registro.description ?? '')); setUrlRepositorio(String(registro.githubUrl ?? '')) }}>Editar</button> <button className="button button-danger" onClick={() => setPendienteEliminar(item)}>Eliminar</button></div></li>)}</ul>
            {pendienteEliminar && <div className="admin-confirm" role="alertdialog" aria-label="Confirmar eliminación"><p>¿Eliminar «{etiquetaElemento(pendienteEliminar)}» del contenido local?</p><button className="button button-danger" onClick={() => eliminar(pendienteEliminar)}>Confirmar eliminación</button><button className="button button-secondary" onClick={() => setPendienteEliminar(null)}>Cancelar</button></div>}
            {!elementos.length && <p className="empty-state">No hay elementos que coincidan.</p>}
            {mensaje && <p role="status" className="form-feedback">{mensaje}</p>}
          </>
        )}
      </div>
    </dialog>
  )
}















