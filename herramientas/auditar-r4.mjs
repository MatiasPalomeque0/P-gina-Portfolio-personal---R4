/** Inventario reproducible de nombres, documentación y tamaños de R4. */
/* global URL, console */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const raizProyecto = fileURLToPath(new URL('../', import.meta.url))
const raices = ['src', 'pruebas', 'herramientas', 'database'].map((ruta) => join(raizProyecto, ruta))
const indiceDocumental = await readFile(new URL('../documentacion/ARCHIVOS_PROPIOS.md', import.meta.url), 'utf8')
const archivos = []
async function recorrer(directorio) {
  for (const entrada of await readdir(directorio, { withFileTypes: true })) {
    const ruta = join(directorio, entrada.name)
    if (entrada.isDirectory()) await recorrer(ruta)
    else if (/\.(ts|tsx|js|jsx|mjs|css|sql)$/.test(entrada.name)) archivos.push(ruta)
  }
}
for (const raiz of raices) await recorrer(raiz)
archivos.push(join(raizProyecto, 'vitest.config.ts'), join(raizProyecto, 'playwright.config.ts'))
const inventario = []
for (const archivo of archivos) {
  const contenido = await readFile(archivo, 'utf8')
  const relativo = relative(raizProyecto, archivo).replaceAll('\\', '/')
  const embebido = /\/\*\*|^\s*\/\//m.test(contenido)
  const complementario = indiceDocumental.includes(`\`${relativo}\``) || indiceDocumental.includes(`\`${relativo.replace(/^src\//, '')}\``)
  inventario.push({ archivo: relativo, lineas: contenido.split(/\r?\n/).length, documentado: embebido || complementario, embebido, complementario })
}
const salida = { generado: new Date().toISOString(), total: inventario.length, documentados: inventario.filter((item) => item.documentado).length, archivos: inventario }
await writeFile(new URL('../AUDITORIA_NOMENCLATURA_R4.json', import.meta.url), JSON.stringify(salida, null, 2))
console.log(`Archivos: ${salida.total}; documentados: ${salida.documentados}`)
