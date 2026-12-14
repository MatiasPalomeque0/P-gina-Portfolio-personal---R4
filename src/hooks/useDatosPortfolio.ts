import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPortfolioData, getUltimaFuente, obtenerContenidoInicial, type PortfolioData } from '../servicios/servicioPortfolio'
import { suscribirCambiosPortfolio } from '../servicios/repositorioSupabase'

const INTERVALO_REVALIDACION_MS = 60_000

export type RemoteStatus = 'loading' | 'success' | 'error'

interface PortfolioState {
  data: PortfolioData | null
  status: RemoteStatus
  error: string | null
  source: 'remota' | 'local'
}

export function useDatosPortfolio() {
  const contenidoInicial = obtenerContenidoInicial()
  const [state, setState] = useState<PortfolioState>({
    data: contenidoInicial,
    status: 'success',
    error: null,
    source: 'local',
  })
  const requestId = useRef(0)

  const load = useCallback(async (forceRefresh = false) => {
    const currentRequest = ++requestId.current

    await Promise.resolve()

    if (currentRequest !== requestId.current) {
      return
    }

    setState((current) => ({ ...current, status: current.data ? 'success' : 'loading', error: null }))

    try {
      const data = await fetchPortfolioData(forceRefresh)

      if (currentRequest !== requestId.current) {
        return
      }

      setState({ data, status: 'success', error: null, source: getUltimaFuente() })
    } catch (error) {
      if (currentRequest !== requestId.current) {
        return
      }

      setState({
        data: null,
        status: 'error',
        error: error instanceof Error ? error.message : 'Ocurrió un error inesperado al cargar el portfolio.',
        source: 'local',
      })
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load()
    }, 0)

    return () => {
      window.clearTimeout(timer)
      requestId.current += 1
    }
  }, [load])

  useEffect(() => {
    const cancelar = suscribirCambiosPortfolio(() => { void load(true) })
    const intervalo = window.setInterval(() => { void load(true) }, INTERVALO_REVALIDACION_MS)
    return () => {
      window.clearInterval(intervalo)
      cancelar()
    }
  }, [load])

  return {
    ...state,
    retry: () => load(true),
  }
}















