# Arquitectura

R4 es una aplicación React + TypeScript + Vite. `App` compone las secciones, los componentes presentan la información y `servicios/servicioPortfolio.ts` coordina la fuente remota con el respaldo local. La interfaz no depende de que Supabase esté disponible.

```mermaid
flowchart LR
  App --> Componentes
  App --> HookDatos
  HookDatos --> Servicio
  Servicio --> Supabase
  Servicio --> LocalStorage
```
