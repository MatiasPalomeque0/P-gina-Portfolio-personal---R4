# Inventario documental individual

Este índice documenta cada archivo propio de `src`. Las convenciones `index.css`, `vite-env.d.ts`, `database.ts` y `portfolio.ts` conservan sus nombres por compatibilidad; sus contratos se explican aquí.

| Archivo | Responsabilidad y relación |
|---|---|
| `Aplicacion.tsx` | Punto de composición; conecta navegación, datos, secciones y panel demo. |
| `principal.tsx` | Punto de entrada React; monta la aplicación en el elemento raíz. |
| `index.css` | Tokens de tema, layout, responsive, foco y movimiento reducido. |
| `vite-env.d.ts` | Declaraciones de tipos exigidas por Vite. |
| `biblioteca/supabase.ts` | Crea el cliente público opcional y evita fallos si faltan variables. |
| `componentes/BarraNavegacion.tsx` | Menú principal, navegación por anclas y acceso al panel. |
| `componentes/Contacto.tsx` | Renderiza únicamente medios de contacto configurados. |
| `componentes/ControlesFlotantes.tsx` | Control visual de tema y acciones flotantes. |
| `componentes/Educacion.tsx` | Presenta formación técnica desde datos tipados. |
| `componentes/EncabezadoSeccion.tsx` | Encabezado reutilizable para jerarquía de secciones. |
| `componentes/EstadoRemoto.tsx` | Estados de carga, error, vacío y contenido remoto. |
| `componentes/EstadoVacio.tsx` | Mensaje accesible para colecciones sin elementos. |
| `componentes/Experiencia.tsx` | Presenta experiencias y proyectos formativos. |
| `componentes/Habilidades.tsx` | Agrupa habilidades y delega cada categoría. |
| `componentes/Logros.tsx` | Presenta logros con estado remoto reutilizable. |
| `componentes/PanelAdministracion.tsx` | ABM local demo y formulario de acceso remoto preparado. |
| `componentes/PiePagina.tsx` | Pie con identidad y enlaces públicos. |
| `componentes/Presentacion.tsx` | Hero, identidad, fotografía y llamadas a la acción. |
| `componentes/ProyectoCard.tsx` | Tarjeta segura de proyecto y enlaces opcionales. |
| `componentes/Proyectos.tsx` | Listado filtrable visual de proyectos. |
| `componentes/RevelarSeccion.tsx` | Animación de entrada respetando reducción de movimiento. |
| `componentes/SobreMi.tsx` | Sección biográfica y contexto personal. |
| `componentes/TarjetaCategoriaHabilidad.tsx` | Tarjeta visual para una categoría de habilidades. |
| `datos/datosPortfolio.ts` | Semilla pública, perfil, educación, proyectos y logros comprobados. |
| `hooks/useDatosPortfolio.ts` | Estado React, cancelación de solicitudes obsoletas y reintento. |
| `hooks/useRevelado.ts` | Observa visibilidad para animaciones progresivas. |
| `hooks/useSeccionActiva.ts` | Determina la sección visible para la navegación. |
| `servicios/autenticacionSupabase.ts` | Adaptador Auth; no contiene secretos ni ejecuta migraciones. |
| `servicios/administracionSupabase.ts` | ABM remoto autenticado y relaciones proyecto-tecnología; RLS decide la autorización. |
| `servicios/persistenciaPortfolio.ts` | Lectura/escritura tolerante a fallos y marca cambios locales. |
| `servicios/servicioPortfolio.ts` | Orquesta cache, timeout, fallback y protección contra sobrescritura local. |
| `servicios/repositorioSupabase.ts` | Encapsula consultas y mapeos de las colecciones públicas remotas. |
| `tipos/database.ts` | Contrato generado para tablas remotas; no se traducen sus claves. |
| `tipos/portfolio.ts` | Interfaces públicas de perfil, proyectos y contenido. |
| `utilidades/validarUrlSegura.ts` | Acepta solo enlaces HTTP(S) bien formados. |
| `pruebas/contratos-r4.test.mjs` | Pruebas Node de regresión para timeout, fallback y persistencia tolerante. |
| `herramientas/auditar-r4.mjs` | Genera el inventario cuantitativo de código y documentación. |
| `herramientas/medir-r4.mjs` | Ejecuta mediciones headless, detecta overflow y guarda capturas responsive. |
| `pruebas/e2e/portfolio.spec.ts` | Recorridos E2E públicos y ABM demo en seis resoluciones. |
| `pruebas/e2e/accesibilidad.spec.ts` | Auditoría Axe de violaciones críticas automatizables. |
| `vitest.config.ts` | Configura Vitest y el entorno jsdom. |
| `playwright.config.ts` | Configura Chromium headless y la matriz responsive. |
| `database/migraciones/20261214_politicas_admin.sql` | Borrador de RLS local no ejecutado remotamente. |
| `pruebas/validarUrlSegura.test.ts` | Prueba Vitest de protocolos permitidos y entradas inseguras. |
| `database/schema.sql` | Esquema histórico de tablas públicas de Supabase. |
| `database/migrate_portfolio.sql` | Migración histórica de contenido inicial; no se ejecuta desde el cliente. |
| `database/migrations/001_identificadores_y_periodos.sql` | Migración histórica de identificadores y periodos, conservada como referencia. |
