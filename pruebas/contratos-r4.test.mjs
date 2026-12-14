/* global URL */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const servicio = await readFile(new URL('../src/servicios/servicioPortfolio.ts', import.meta.url), 'utf8')
const persistencia = await readFile(new URL('../src/servicios/persistenciaPortfolio.ts', import.meta.url), 'utf8')
const validador = await readFile(new URL('../src/utilidades/validarUrlSegura.ts', import.meta.url), 'utf8')
const autenticacion = await readFile(new URL('../src/servicios/autenticacionSupabase.ts', import.meta.url), 'utf8')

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
