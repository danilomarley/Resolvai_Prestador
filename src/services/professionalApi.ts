import { ApiError, apiRequest } from './api'
import { isUuid } from './userApi'

export type PersonType = 'PF' | 'PJ'
export type Specialty = { codigo: string; nome: string }

/** Dados profissionais editáveis (PATCH /fornecedores/me); também compõem o cadastro e a ativação. */
export type ProfessionalData = {
  name: string
  nomeExibicao: string
  telefone: string
  cidadeAtuacao: string
  ufAtuacao: string
  raioAtendimentoKm: number
  bio?: string
  registroProfissional?: string
  especialidades: string[]
}
export type ActivationInput = ProfessionalData & { tipoPessoa: PersonType; cpf?: string; cnpj?: string }
export type RegistrationInput = ActivationInput & { email: string; password: string }

export type ProfessionalProfile = {
  idUsuario: string; tipoPessoa: PersonType; name: string; email: string; cpf?: string; telefone: string
  nomeExibicao: string; cnpj: string | null; bio: string | null; cidadeAtuacao: string; ufAtuacao: string
  raioAtendimentoKm: number; registroProfissional: string | null; especialidades: string[]
}

const invalid = () => new ApiError(502, 'A API retornou dados incompatíveis com o contrato esperado.')
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown): value is string => typeof value === 'string'
const nullableText = (value: unknown) => value === null || value === undefined || text(value)

export function parseSpecialties(value: unknown): Specialty[] {
  if (!Array.isArray(value) || !value.every((item) => object(item) && text(item.codigo) && text(item.nome))) throw invalid()
  return value as Specialty[]
}

export function parseProfessional(value: unknown): ProfessionalProfile {
  if (!object(value) || !text(value.idUsuario) || !isUuid(value.idUsuario) || (value.tipoPessoa !== 'PF' && value.tipoPessoa !== 'PJ')
    || !text(value.name) || !text(value.email) || !text(value.telefone) || !text(value.nomeExibicao)
    || !text(value.cidadeAtuacao) || !text(value.ufAtuacao) || typeof value.raioAtendimentoKm !== 'number'
    || !Array.isArray(value.especialidades) || !value.especialidades.every(text)
    || !nullableText(value.cnpj) || !nullableText(value.bio) || !nullableText(value.registroProfissional) || !nullableText(value.cpf)) throw invalid()
  return value as unknown as ProfessionalProfile
}

export const getSpecialties = async (signal?: AbortSignal) => parseSpecialties(await apiRequest('/api/v1/especialidades', { signal }))

/** Cadastro público: cria a conta (Prestador) e o perfil profissional de uma vez. */
export const registerProvider = async (input: RegistrationInput) =>
  parseProfessional(await apiRequest('/api/v1/auth/register-provider', { method: 'POST', body: input }))

/** Ativa o perfil profissional de uma conta existente (Cliente ou Prestador sem perfil). */
export const completeRegistration = async (token: string, input: ActivationInput) =>
  parseProfessional(await apiRequest('/api/v1/fornecedores/me/complete-registration', { method: 'POST', token, body: input }))

export const getProfessional = async (token: string, signal?: AbortSignal) =>
  parseProfessional(await apiRequest('/api/v1/fornecedores/me', { token, signal }))

export const updateProfessional = async (token: string, input: ProfessionalData) =>
  parseProfessional(await apiRequest('/api/v1/fornecedores/me', { method: 'PATCH', token, body: input }))
