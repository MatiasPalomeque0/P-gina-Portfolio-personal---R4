import { supabaseConfigured } from '../biblioteca/supabase'
import { obtenerExperiencias, obtenerHabilidades, obtenerLogros, obtenerProyectos } from './repositorioSupabase'
import { achievements as staticAchievements, experiences as staticExperiences, projects as staticProjects, skills as staticSkills } from '../datos/datosPortfolio'
import { guardarContenidoLocal, leerContenidoLocal, tieneCambiosLocales } from './persistenciaPortfolio'
import type { PortfolioData } from '../tipos/portfolio'
export type { PortfolioData } from '../tipos/portfolio'

const TIEMPO_MAXIMO_MS = 8000
const contenidoSemilla: PortfolioData = { projects: staticProjects, skills: staticSkills, experiences: staticExperiences, achievements: staticAchievements }

export function obtenerContenidoInicial(): PortfolioData { return leerContenidoLocal() ?? contenidoSemilla }

let cachedPortfolioData: PortfolioData | null = null
let portfolioDataRequest: Promise<PortfolioData> | null = null
let ultimaFuente: 'remota' | 'local' = 'local'

export function getUltimaFuente(): 'remota' | 'local' {
  return ultimaFuente
}

export async function fetchPortfolioData(forceRefresh = false): Promise<PortfolioData> {
  if (forceRefresh) {
    cachedPortfolioData = null
  }

  if (cachedPortfolioData) {
    return cachedPortfolioData
  }

  if (!portfolioDataRequest) {
    const cargarRemoto = async () => {
      if (!supabaseConfigured) throw new Error('La fuente remota no está configurada.')
      return Promise.all([obtenerProyectos(), obtenerHabilidades(), obtenerExperiencias(), obtenerLogros()])
    }
    const conTiempoLimite = Promise.race([
      cargarRemoto(),
      new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('La conexión remota superó el tiempo de espera.')), TIEMPO_MAXIMO_MS)),
    ])
    portfolioDataRequest = conTiempoLimite
      .then(([projects, skills, experiences, achievements]) => {
        if (!projects.length && !skills.length && !experiences.length && !achievements.length) {
          throw new Error('La fuente remota no devolvió contenido publicado.')
        }
        const data = { projects, skills, experiences, achievements }
        if (tieneCambiosLocales()) {
          const local = leerContenidoLocal()
          cachedPortfolioData = local ?? data
          ultimaFuente = local ? 'local' : 'remota'
          return cachedPortfolioData
        }
        cachedPortfolioData = data
        ultimaFuente = 'remota'
        guardarContenidoLocal(data)
        return data
      })
      .catch(() => {
        const local = leerContenidoLocal() ?? contenidoSemilla
        cachedPortfolioData = local
        ultimaFuente = 'local'
        guardarContenidoLocal(local)
        return local
      })
      .finally(() => {
        portfolioDataRequest = null
      })
  }

  return portfolioDataRequest
}
















