import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('la página pública no presenta violaciones críticas automatizables', async ({ page }) => {
  await page.goto('/')
  const resultado = await new AxeBuilder({ page }).analyze()
  expect(resultado.violations.filter((violacion) => violacion.impact === 'critical')).toEqual([])
})
