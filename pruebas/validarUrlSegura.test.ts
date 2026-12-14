import { describe, expect, it } from 'vitest'
import { esUrlSegura } from '../src/utilidades/validarUrlSegura'

describe('esUrlSegura', () => {
  it('acepta URLs HTTP y HTTPS', () => {
    expect(esUrlSegura('https://github.com/MatiasPalomeque0')).toBe(true)
    expect(esUrlSegura('http://localhost:5211')).toBe(true)
  })

  it('rechaza protocolos peligrosos y entradas inválidas', () => {
    expect(esUrlSegura('javascript:alert(1)')).toBe(false)
    expect(esUrlSegura('file:///secreto')).toBe(false)
    expect(esUrlSegura('no es una url')).toBe(false)
  })
})
