# Panel administrativo

El panel tiene dos modos explícitos. La demo usa únicamente `localStorage`.
El modo remoto inicia sesión con Supabase Auth, comprueba el identificador
administrativo autorizado por RLS y ejecuta ABM mediante la clave pública; no
contiene ni solicita claves privilegiadas.

El panel demo permite inspeccionar, buscar y eliminar elementos del contenido local. Requiere una acción explícita de ingreso, muestra su limitación de seguridad y guarda únicamente el contenido público en el navegador. Las operaciones remotas requieren autenticación y políticas RLS reales, por lo que no se simulan en el cliente.
