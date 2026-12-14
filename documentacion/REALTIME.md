# Sincronización Realtime

## Propósito

El portfolio mantiene una suscripción Supabase Realtime para detectar cambios en las tablas públicas. El módulo `servicios/repositorioSupabase.ts` registra un único canal con eventos `postgres_changes` para proyectos, tecnologías, relaciones, habilidades, experiencias y logros.

## Flujo

```mermaid
sequenceDiagram
  participant S as Supabase Realtime
  participant C as Canal del portfolio
  participant H as useDatosPortfolio
  participant R as Lectura pública
  S-->>C: INSERT / UPDATE / DELETE
  C-->>H: invalida la caché con debounce
  H->>R: vuelve a consultar con RLS
  R-->>H: solo contenido publicado
  H-->>H: actualiza el estado React sin F5
```

El evento no se utiliza como fuente de datos ni se inserta directamente en la interfaz. Solo dispara una lectura nueva; así se conservan los filtros `publicado = true` y las políticas RLS. Los eventos consecutivos se agrupan durante 100 ms para evitar solicitudes redundantes.

## Ciclo de vida y seguridad

La suscripción se crea al montar `useDatosPortfolio` y se elimina al desmontar mediante `removeChannel`. Si Supabase no está configurado, el hook continúa usando el fallback local. La suscripción no concede permisos administrativos y no reemplaza RLS.

La publicación de las tablas en Realtime y sus permisos son configuración del proyecto Supabase. Esta implementación no ejecuta migraciones ni modifica la publicación remota. Si el canal no obtiene estado `SUBSCRIBED`, la aplicación conserva el comportamiento correcto mediante la carga inicial y el botón de reintento; la activación remota debe realizarse de forma revisable en Supabase.

## Revalidación periódica

Además del canal, `useDatosPortfolio` revalida cada 60 segundos. La reconsulta detecta eliminaciones —que no se publican por Realtime en este proyecto— y transiciones de publicado a borrador. El temporizador se cancela al desmontar y comparte la misma deduplicación de solicitudes del servicio, por lo que no se acumulan intervalos ni canales.
