import type { Skill } from '../tipos/portfolio'
import type { RemoteStatus } from '../hooks/useDatosPortfolio'
import { EstadoRemoto } from './EstadoRemoto'
import { EncabezadoSeccion } from './EncabezadoSeccion'
import { RevelarSeccion } from './RevelarSeccion'
import { TarjetaCategoriaHabilidad } from './TarjetaCategoriaHabilidad'

interface HabilidadesProps {
  skills: Skill[]
  status: RemoteStatus
  error: string | null
  onRetry: () => void
}

const preferredCategoryOrder = ['Frontend', 'Backend', 'Bases de datos', 'Herramientas', 'Otros']

function groupSkillsByCategory(skills: Skill[]) {
  const groups = new Map<string, Skill[]>()

  for (const skill of skills) {
    const category = skill.category.trim() || 'Sin categoría'
    const group = groups.get(category) ?? []
    group.push(skill)
    groups.set(category, group)
  }

  // Las categorías conocidas mantienen su orden y las nuevas aparecen al final
  // según el orden de la primera habilidad recibida desde Supabase.
  const orderedCategories = [
    ...preferredCategoryOrder.filter((category) => groups.has(category)),
    ...[...groups.keys()].filter((category) => !preferredCategoryOrder.includes(category)),
  ]

  return orderedCategories.map((category) => ({ category, skills: groups.get(category) ?? [] }))
}

export function Habilidades({ skills, status, error, onRetry }: HabilidadesProps) {
  const categories = groupSkillsByCategory(skills)

  return (
    <section id="habilidades" className="section-pad" aria-labelledby="skills-title">
      <div className="container">
        <RevelarSeccion>
          <EncabezadoSeccion
            eyebrow="02 / Habilidades"
            title="Tecnologías y herramientas"
            description="Conocimientos organizados por área, obtenidos directamente desde el portfolio publicado."
            id="skills-title"
          />
        </RevelarSeccion>

        <EstadoRemoto
          status={status}
          error={error}
          hasData={skills.length > 0}
          emptyTitle="No hay habilidades publicadas"
          emptyDescription="No hay habilidades visibles en Supabase en este momento."
          onRetry={onRetry}
        >
          <div className="skills-grid">
            {categories.map(({ category, skills: categorySkills }) => (
              <TarjetaCategoriaHabilidad key={category} category={category} skills={categorySkills} />
            ))}
          </div>
        </EstadoRemoto>
      </div>
    </section>
  )
}














