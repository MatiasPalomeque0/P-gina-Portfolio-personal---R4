# Arquitectura

R4 es una aplicación React + TypeScript + Vite. `App` compone las secciones, los componentes presentan la información y `servicios/servicioPortfolio.ts` coordina la fuente remota con el respaldo local. La interfaz no depende de que Supabase esté disponible.

```mermaid
flowchart LR
  App --> Componentes
  App --> HookDatos
  HookDatos --> Servicio
  Servicio --> Supabase
  Servicio --> LocalStorage
  HookDatos --> Realtime
  Realtime --> Supabase
```

`useDatosPortfolio` también registra una suscripción Realtime de solo invalidación. Cada evento provoca una consulta pública nueva, en lugar de confiar en el payload, para conservar RLS y el filtro de contenido publicado.
