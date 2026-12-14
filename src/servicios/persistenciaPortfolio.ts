/**
 * Persistencia local del contenido público del portfolio.
 * Mantiene un respaldo utilizable cuando la fuente remota no está disponible.
 */
import type { PortfolioData } from '../tipos/portfolio'

const CLAVE = 'portfolio-r4-contenido-v1'
const CLAVE_CAMBIOS = 'portfolio-r4-cambios-locales-v1'

export function leerContenidoLocal(): PortfolioData | null {
  try {
    const guardado = window.localStorage.getItem(CLAVE)
    if (!guardado) return null
    const datos = JSON.parse(guardado) as PortfolioData
    if (!Array.isArray(datos.projects) || !Array.isArray(datos.skills) || !Array.isArray(datos.experiences) || !Array.isArray(datos.achievements)) return null
    return datos
  } catch {
    return null
  }
}

export function guardarContenidoLocal(datos: PortfolioData): boolean {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(datos))
    return true
  } catch {
    return false
  }
}

export function marcarCambiosLocales(): void {
  try { window.localStorage.setItem(CLAVE_CAMBIOS, 'true') } catch { /* almacenamiento opcional */ }
}

export function tieneCambiosLocales(): boolean {
  try { return window.localStorage.getItem(CLAVE_CAMBIOS) === 'true' } catch { return false }
}















