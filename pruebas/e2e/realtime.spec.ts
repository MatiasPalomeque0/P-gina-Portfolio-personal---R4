/**
 * Verifica en dos contextos Chromium aislados que el canal Realtime se suscriba
 * sin errores y que la vista pública pueda cargarse sin recargas manuales.
 */
import { expect, test } from '@playwright/test'

test('dos contextos independientes suscriben Realtime sin errores', async ({ browser }) => {
  const contextos = await Promise.all([browser.newContext(), browser.newContext()])
  const paginas = await Promise.all(contextos.map(async (contexto) => {
    const pagina = await contexto.newPage()
    let suscrito = false
    const errores: string[] = []
    pagina.on('pageerror', (error) => errores.push(error.message))
    pagina.on('websocket', (socket) => {
      socket.on('framereceived', (datos) => {
        const texto = typeof datos === 'string' ? datos : JSON.stringify(datos)
        if (texto.includes('Subscribed to PostgreSQL')) suscrito = true
        if (texto.includes('CHANNEL_ERROR')) errores.push('CHANNEL_ERROR')
      })
    })
    await pagina.goto('/')
    await expect(pagina.getByRole('heading', { name: 'Portfolio personal', exact: true })).toBeVisible()
    await pagina.waitForTimeout(1500)
    return { pagina, suscrito, errores }
  }))

  for (const resultado of paginas) {
    expect(resultado.suscrito).toBe(true)
    expect(resultado.errores).toEqual([])
  }

  await Promise.all(contextos.map((contexto) => contexto.close()))
})
