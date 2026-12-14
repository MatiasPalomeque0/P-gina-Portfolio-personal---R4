/** Valida enlaces públicos permitiendo únicamente HTTP(S). */
export function esUrlSegura(valor: string): boolean {
  try {
    const url = new URL(valor.trim())
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}














