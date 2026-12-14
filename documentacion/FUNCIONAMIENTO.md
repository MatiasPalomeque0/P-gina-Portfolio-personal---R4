# Funcionamiento

El portfolio carga primero el contenido publicado de Supabase cuando existe configuración válida. La solicitud tiene un límite de ocho segundos; ante DNS, HTTP, configuración ausente, respuesta vacía o datos locales corruptos se utiliza la semilla local. Los datos remotos válidos se cachean en `localStorage` para la siguiente visita.

## Actualización sin recarga

La vista pública obtiene datos mediante `useDatosPortfolio`. Después de montar el componente, el hook escucha cambios Realtime en las seis tablas del portfolio. Los eventos se agrupan y producen una nueva lectura declarativa; no se utiliza `window.location.reload()`.
