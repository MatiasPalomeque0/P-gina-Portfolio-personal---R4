# Autenticación administrativa

El frontend valida que la sesión corresponda al usuario administrativo
`06164c9e-427a-4a8d-b06e-c2d2f4460f93`, que es el único autorizado por las
políticas remotas `administrador_r4`. No se utiliza `app_metadata` como fuente
de autorización. Esta comprobación solo mejora la experiencia y evita mostrar
el panel a otra cuenta; la seguridad efectiva continúa en RLS.

`servicios/autenticacionSupabase.ts` encapsula inicio, cierre y recuperación de sesión mediante Supabase Auth. El panel muestra el acceso remoto solamente cuando existen las variables públicas de Supabase. La autorización efectiva debe provenir de RLS; el modo demo local no es un mecanismo de seguridad.
