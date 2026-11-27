// Máscaras e validações compartilhadas pelos formulários de cadastro/perfil profissional.
export const states = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO']

export const digits = (value: string) => value.replace(/\D/g, '')

export const maskCpf = (value: string) => digits(value).slice(0, 11)
  .replace(/(\d{3})(\d)/, '$1.$2')
  .replace(/(\d{3})(\d)/, '$1.$2')
  .replace(/(\d{3})(\d{1,2})$/, '$1-$2')

export const maskCnpj = (value: string) => digits(value).slice(0, 14)
  .replace(/(\d{2})(\d)/, '$1.$2')
  .replace(/(\d{3})(\d)/, '$1.$2')
  .replace(/(\d{3})(\d)/, '$1/$2')
  .replace(/(\d{4})(\d{1,2})$/, '$1-$2')

export const maskPhone = (value: string) => {
  const d = digits(value).slice(0, 11)
  if (d.length < 3) return d
  const split = d.length > 10 ? 7 : 6
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}${d.length > split ? `-${d.slice(split)}` : ''}`
}

// DDD de 11 a 99; celular (11 dígitos) começa com 9.
export const isValidPhone = (value: string) => {
  const d = digits(value)
  return /^[1-9][1-9]/.test(d) && (d.length === 10 || (d.length === 11 && d[2] === '9'))
}

/** Dígito verificador de CPF (11) e CNPJ (14); sequências repetidas são inválidas. */
function checkDigit(base: number[], weights: number[]) {
  const sum = base.reduce((total, digit, index) => total + digit * weights[index], 0) % 11
  return sum < 2 ? 0 : 11 - sum
}

export function isValidCpf(value: string) {
  const d = digits(value)
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false
  const n = [...d].map(Number)
  return checkDigit(n.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2]) === n[9]
    && checkDigit(n.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) === n[10]
}

export function isValidCnpj(value: string) {
  const d = digits(value)
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false
  const n = [...d].map(Number)
  return checkDigit(n.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === n[12]
    && checkDigit(n.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === n[13]
}
