# Autenticación administrativa

`servicios/autenticacionSupabase.ts` encapsula inicio, cierre y recuperación de sesión mediante Supabase Auth. El panel muestra el acceso remoto solamente cuando existen las variables públicas de Supabase. La autorización efectiva debe provenir de RLS; el modo demo local no es un mecanismo de seguridad.
