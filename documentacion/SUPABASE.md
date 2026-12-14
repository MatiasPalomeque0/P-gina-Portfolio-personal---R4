# Supabase

El cliente se crea solamente cuando las variables públicas están presentes y la URL es válida. Nunca se incluye `service_role` en el frontend. Si la conexión falla, la aplicación continúa con contenido local y permite reintentar.
