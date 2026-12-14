/** Medición headless reproducible de carga, errores HTTP y capturas responsive. */
/* global URL, console, performance, document, window */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const directorio = fileURLToPath(new URL('../evidencias-r4/', import.meta.url))
await mkdir(directorio, { recursive: true })
const navegador = await chromium.launch({ headless: true })
const resultados = []
for (const [ancho, alto] of [[360, 800], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
  const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto } })
  const errores = []
  pagina.on('pageerror', (error) => errores.push(error.message))
  const respuesta = await pagina.goto('http://localhost:5211/', { waitUntil: 'networkidle' })
  const metricas = await pagina.evaluate(() => {
    const navegacion = performance.getEntriesByType('navigation')[0]
    return { domContentLoaded: navegacion?.domContentLoadedEventEnd ?? null, carga: navegacion?.loadEventEnd ?? null, anchoDocumento: document.documentElement.scrollWidth, anchoVentana: window.innerWidth }
  })
  await pagina.screenshot({ path: `${directorio}/captura-${ancho}x${alto}.png`, fullPage: true })
  resultados.push({ ancho, alto, http: respuesta?.status() ?? null, errores, overflowHorizontal: metricas.anchoDocumento > metricas.anchoVentana + 1, ...metricas })
  await pagina.close()
}
await navegador.close()
await writeFile(`${directorio}/metricas.json`, JSON.stringify(resultados, null, 2))
console.log(JSON.stringify(resultados, null, 2))
