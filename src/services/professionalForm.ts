import type { ActivationInput, PersonType, ProfessionalData, ProfessionalProfile } from './professionalApi'
import { digits, isValidCnpj, isValidCpf, isValidPhone, states } from './registrationForm'

export type FormMode = 'signup' | 'activate' | 'edit'

export type ProfessionalFormValues = {
  tipoPessoa: PersonType; name: string; nomeExibicao: string; cpf: string; cnpj: string; telefone: string
  cidadeAtuacao: string; ufAtuacao: string; raio: string; bio: string; registroProfissional: string; especialidades: string[]
}

export const emptyProfessional = (name = ''): ProfessionalFormValues => ({
  tipoPessoa: 'PF', name, nomeExibicao: name, cpf: '', cnpj: '', telefone: '', cidadeAtuacao: '', ufAtuacao: '',
  raio: '20', bio: '', registroProfissional: '', especialidades: [],
})

export const fromProfile = (profile: ProfessionalProfile): ProfessionalFormValues => ({
  tipoPessoa: profile.tipoPessoa, name: profile.name, nomeExibicao: profile.nomeExibicao, cpf: profile.cpf ?? '',
  cnpj: profile.cnpj ?? '', telefone: profile.telefone, cidadeAtuacao: profile.cidadeAtuacao, ufAtuacao: profile.ufAtuacao,
  raio: String(profile.raioAtendimentoKm), bio: profile.bio ?? '', registroProfissional: profile.registroProfissional ?? '',
  especialidades: profile.especialidades,
})

/**
 * Valida o formulário e monta os dados que a API recebe. `needsCpf` é falso quando a conta já tem CPF
 * (ativação de quem já se cadastrou como contratante): a API reaproveita o existente.
 */
export function buildProfessional(form: ProfessionalFormValues, mode: FormMode, needsCpf = true):
  { data: ProfessionalData; activation: ActivationInput | null } | { error: string } {
  if (!form.name.trim()) return { error: 'Informe seu nome completo.' }
  if (!form.nomeExibicao.trim()) return { error: 'Informe o nome de exibição (como os clientes verão você).' }
  if (mode !== 'edit') {
    if (form.tipoPessoa === 'PF' && needsCpf && !isValidCpf(form.cpf)) return { error: 'Informe um CPF válido.' }
    if (form.tipoPessoa === 'PJ' && !isValidCnpj(form.cnpj)) return { error: 'Informe um CNPJ válido.' }
  }
  if (!isValidPhone(form.telefone)) return { error: 'Informe um telefone válido com DDD, por exemplo (85) 99999-9999.' }
  if (!form.cidadeAtuacao.trim()) return { error: 'Informe a cidade onde você atua.' }
  if (!states.includes(form.ufAtuacao.toUpperCase())) return { error: 'Selecione a UF de atuação.' }
  const radius = Number(form.raio)
  if (!Number.isInteger(radius) || radius < 1 || radius > 200) return { error: 'O raio de atendimento deve ser um número inteiro de 1 a 200 km.' }
  if (form.bio.length > 360) return { error: 'A apresentação pode ter no máximo 360 caracteres.' }
  if (form.registroProfissional.length > 80) return { error: 'O registro profissional pode ter no máximo 80 caracteres.' }
  if (!form.especialidades.length) return { error: 'Escolha ao menos uma especialidade.' }
  const data: ProfessionalData = {
    name: form.name.trim(), nomeExibicao: form.nomeExibicao.trim(), telefone: digits(form.telefone),
    cidadeAtuacao: form.cidadeAtuacao.trim(), ufAtuacao: form.ufAtuacao.toUpperCase(), raioAtendimentoKm: radius,
    ...(form.bio.trim() ? { bio: form.bio.trim() } : {}),
    ...(form.registroProfissional.trim() ? { registroProfissional: form.registroProfissional.trim() } : {}),
    especialidades: form.especialidades,
  }
  if (mode === 'edit') return { data, activation: null }
  return {
    data,
    activation: {
      ...data, tipoPessoa: form.tipoPessoa,
      ...(form.tipoPessoa === 'PF' ? (needsCpf ? { cpf: digits(form.cpf) } : {}) : { cnpj: digits(form.cnpj) }),
    },
  }
}
