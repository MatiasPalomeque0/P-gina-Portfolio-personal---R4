# Supabase

El cliente se crea solamente cuando las variables públicas están presentes y la URL es válida. Nunca se incluye `service_role` en el frontend. Si la conexión falla, la aplicación continúa con contenido local y permite reintentar.

La migración remota `activar_realtime_r4_sin_eventos_delete` incorporó las seis tablas a `supabase_realtime` con eventos INSERT y UPDATE. DELETE permanece deliberadamente desactivado; la aplicación cubre esa transición mediante revalidación periódica de 60 segundos. RLS continúa siendo la autoridad para determinar qué filas publicadas puede leer cada visitante.
