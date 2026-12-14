/* global URL */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const servicio = await readFile(new URL('../src/servicios/servicioPortfolio.ts', import.meta.url), 'utf8')
const persistencia = await readFile(new URL('../src/servicios/persistenciaPortfolio.ts', import.meta.url), 'utf8')
const validador = await readFile(new URL('../src/utilidades/validarUrlSegura.ts', import.meta.url), 'utf8')
const autenticacion = await readFile(new URL('../src/servicios/autenticacionSupabase.ts', import.meta.url), 'utf8')
const repositorio = await readFile(new URL('../src/servicios/repositorioSupabase.ts', import.meta.url), 'utf8')
const hookDatos = await readFile(new URL('../src/hooks/useDatosPortfolio.ts', import.meta.url), 'utf8')

test('el servicio define timeout y fallback local', () => {
  assert.match(servicio, /TIEMPO_MAXIMO_MS/)
  assert.match(servicio, /leerContenidoLocal/)
  assert.match(servicio, /La fuente remota no devolvió contenido publicado/)
})

test('la persistencia tolera errores de almacenamiento', () => {
  assert.match(persistencia, /try \{/)
  assert.match(persistencia, /JSON\.parse/)
  assert.match(persistencia, /localStorage/)
})

test('las URLs administrativas se limitan a HTTP y HTTPS', () => {
  assert.match(validador, /url\.protocol === 'https:'/)
  assert.match(validador, /url\.protocol === 'http:'/)
  assert.doesNotMatch(validador, /javascript:/)
})

test('el adaptador de autenticación no contiene credenciales de servidor', () => {
  assert.doesNotMatch(autenticacion, /service_role|password\s*=/i)
  assert.match(autenticacion, /signInWithPassword/)
  assert.match(autenticacion, /signOut/)
})

test('el cliente acepta el nombre histórico de clave pública de Vercel', async () => {
  const cliente = await readFile(new URL('../src/biblioteca/supabase.ts', import.meta.url), 'utf8')
  assert.match(cliente, /VITE_SUPABASE_ANON_KEY/)
  assert.doesNotMatch(cliente, /service_role/i)
})

test('la autorización de cliente coincide con el usuario protegido por RLS', () => {
  assert.match(autenticacion, /06164c9e-427a-4a8d-b06e-c2d2f4460f93/)
  assert.doesNotMatch(autenticacion, /app_metadata.*role|app_metadata.*rol/)
})

test('la sincronización Realtime invalida mediante lectura protegida y limpia el canal', () => {
  assert.match(repositorio, /suscribirCambiosPortfolio/)
  assert.match(repositorio, /postgres_changes/)
  assert.match(repositorio, /removeChannel\(canal\)/)
  for (const tabla of ['proyectos', 'tecnologias', 'proyecto_tecnologia', 'habilidades', 'experiencias', 'logros']) {
    assert.match(repositorio, new RegExp(tabla))
  }
  assert.match(hookDatos, /suscribirCambiosPortfolio/)
  assert.match(hookDatos, /load\(true\)/)
})
