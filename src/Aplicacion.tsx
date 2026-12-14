import { useEffect, useMemo, useRef, useState } from 'react'
import { Contacto } from './componentes/Contacto'
import { Educacion } from './componentes/Educacion'
import { Experiencia } from './componentes/Experiencia'
import { PiePagina } from './componentes/PiePagina'
import { ControlesFlotantes } from './componentes/ControlesFlotantes'
import { Habilidades } from './componentes/Habilidades'
import { Presentacion } from './componentes/Presentacion'
import { Logros } from './componentes/Logros'
import { BarraNavegacion } from './componentes/BarraNavegacion'
import { Proyectos } from './componentes/Proyectos'
import { SobreMi } from './componentes/SobreMi'
import { useDatosPortfolio } from './hooks/useDatosPortfolio'
import { useSeccionActiva } from './hooks/useSeccionActiva'
import { PanelAdministracion } from './componentes/PanelAdministracion'
import { education, profile } from './datos/datosPortfolio'

function Aplicacion() {
  const sectionIds = useMemo(
    () => ['inicio', 'sobre-mi', 'habilidades', 'proyectos', 'experiencia', 'logros', 'educacion', 'contacto'],
    [],
  )
  const activeSection = useSeccionActiva(sectionIds)
  const portfolioData = useDatosPortfolio()
  const [administracionAbierta, setAdministracionAbierta] = useState(false)
  const dynamicData = portfolioData.data
  const initialAnchor = useRef(window.location.hash)
  const anchorRestored = useRef(false)

  useEffect(() => {
    // React monta los destinos después de que el navegador procesa el hash.
    // Esperar los datos evita desplazar a una posición que luego cambie de altura.
    if (portfolioData.status === 'loading' || anchorRestored.current || window.location.hash !== initialAnchor.current) return
    const target = document.getElementById(initialAnchor.current.slice(1))
    if (!target) return
    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'instant', block: 'start' })
      anchorRestored.current = true
    })
    return () => window.cancelAnimationFrame(frame)
  }, [portfolioData.status])

  return (
    <div className="site-shell">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <BarraNavegacion activeSection={activeSection} onAdmin={() => setAdministracionAbierta(true)} />
      <main id="contenido">
        {portfolioData.status === 'success' && portfolioData.source === 'local' && (
          <p className="data-source-note" role="status">Contenido local disponible. La fuente remota no respondió; podés reintentar cuando vuelva la conexión.</p>
        )}
        <Presentacion profile={profile} />
        <SobreMi profile={profile} />
        <Habilidades
          skills={dynamicData?.skills ?? []}
          status={portfolioData.status}
          error={portfolioData.error}
          onRetry={portfolioData.retry}
        />
        <Proyectos
          projects={dynamicData?.projects ?? []}
          status={portfolioData.status}
          error={portfolioData.error}
          onRetry={portfolioData.retry}
        />
        <Experiencia
          experiences={dynamicData?.experiences ?? []}
          status={portfolioData.status}
          error={portfolioData.error}
          onRetry={portfolioData.retry}
        />
        <Logros
          achievements={dynamicData?.achievements ?? []}
          status={portfolioData.status}
          error={portfolioData.error}
          onRetry={portfolioData.retry}
        />
        <Educacion education={education} />
        <Contacto profile={profile} />
      </main>
      <PiePagina profile={profile} />
      <ControlesFlotantes />
      {administracionAbierta && portfolioData.data && <PanelAdministracion data={portfolioData.data} onClose={() => setAdministracionAbierta(false)} onRefresh={() => void portfolioData.retry()} />}
    </div>
  )
}

export default Aplicacion















