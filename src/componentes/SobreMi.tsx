import type { Profile } from '../tipos/portfolio'
import { EncabezadoSeccion } from './EncabezadoSeccion'
import { RevelarSeccion } from './RevelarSeccion'

interface SobreMiProps {
  profile: Profile
}

export function SobreMi({ profile }: SobreMiProps) {
  return (
    <section id="sobre-mi" className="section-pad section-muted" aria-labelledby="about-title">
      <div className="container">
        <RevelarSeccion>
          <EncabezadoSeccion
            eyebrow="01 / Sobre mí"
            id="about-title"
          />
        </RevelarSeccion>

        <div className="about-grid">
          <RevelarSeccion className="about-statement">
            <p className="large-copy">
              {profile.about[0]}
            </p>
            <p>{profile.about[1]}</p>
          </RevelarSeccion>

          <RevelarSeccion className="about-facts">
            <div className="fact-row">
              <span>Enfoque</span>
              <strong>Desarrollo web</strong>
            </div>
            <div className="fact-row">
              <span>Formación</span>
              <strong>{profile.institution}</strong>
            </div>
            <div className="fact-row">
              <span>Ubicación</span>
              <strong>{profile.location}</strong>
            </div>
          </RevelarSeccion>
        </div>
      </div>
    </section>
  )
}














