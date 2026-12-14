# Seguridad

La aplicación renderiza texto mediante React, no usa `dangerouslySetInnerHTML` y no persiste secretos. El panel ofrece un modo demo local separado y un modo remoto autenticado; el frontend solo reconoce el UUID administrativo protegido por las políticas `administrador_r4`. La autorización definitiva de las operaciones remotas permanece en RLS.

## Realtime

Realtime no se considera un mecanismo de autorización. La aplicación ignora el payload recibido y vuelve a consultar las tablas públicas, de modo que RLS y `publicado = true` determinan qué contenido llega al visitante. La suscripción se limpia al desmontar y no incluye claves privadas.
