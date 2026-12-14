interface EstadoVacioProps {
  title: string
  description: string
}

export function EstadoVacio({ title, description }: EstadoVacioProps) {
  return (
    <div className="empty-state">
      <span className="empty-state-mark" aria-hidden="true">
        +
      </span>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  )
}














