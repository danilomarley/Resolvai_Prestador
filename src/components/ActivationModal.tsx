import { useState } from 'react'
import { Modal } from './Modal'
import { ProfessionalForm, type ProfessionalSubmit } from './ProfessionalForm'
import { LoadError } from './ui'
import { useApi } from '../services/useApi'
import { ApiError } from '../services/api'
import {
  completeRegistration, getProfessional, getSpecialties, updateProfessional,
} from '../services/professionalApi'
import { fromProfile } from '../services/professionalForm'

/**
 * Primeiro acesso: ativa o perfil profissional da conta (contratante que quer prestar serviço, ou prestador
 * legado sem perfil completo). Quando o perfil já existe mas falta especialidade, só pede a correção.
 * Não pode ser dispensado: sem isso o app não tem o que mostrar. Quem preferir pode sair da conta.
 */
export function ActivationModal({ token, userName, hasCpf, existingProfile, onDone, onLogout }: {
  token: string
  userName: string
  /** A conta já tem CPF cadastrado (pessoa física): a API o reaproveita. */
  hasCpf: boolean
  /** Perfil profissional existente mas sem especialidade: o formulário abre preenchido. */
  existingProfile: boolean
  onDone: () => void
  onLogout: () => void
}) {
  const specialties = useApi('specialties', (signal) => getSpecialties(signal))
  const current = useApi(`professional:${token}`, (signal) => getProfessional(token, signal), existingProfile)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save({ data, activation }: ProfessionalSubmit) {
    if (saving) return
    setSaving(true)
    setError('')
    try {
      if (existingProfile) await updateProfessional(token, data)
      else if (activation) await completeRegistration(token, activation)
      onDone()
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Não foi possível salvar. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const loadFailure = specialties.error ?? current.error
  const ready = specialties.data && (!existingProfile || current.data)
  return (
    <Modal size="lg" title={existingProfile ? 'Complete seu perfil' : 'Ative seu perfil de prestador'} dismissible={false}
      onClose={() => undefined}
      description={existingProfile
        ? 'Escolha ao menos uma especialidade para ver os pedidos certos.'
        : 'Informe seus dados profissionais para receber pedidos. Você só precisa fazer isso uma vez.'}
      footer={<>
        <button type="button" className="button button-secondary" onClick={onLogout} disabled={saving}>Sair da conta</button>
        <button type="submit" form="ativacao" className="button button-primary" disabled={saving || !ready}>
          {saving ? 'Salvando…' : existingProfile ? 'Salvar' : 'Ativar perfil'}
        </button>
      </>}>
      {loadFailure ? <LoadError error={loadFailure} onRetry={() => { specialties.retry(); current.retry() }} />
        : !ready ? <p role="status">Carregando…</p>
        : <ProfessionalForm id="ativacao" mode={existingProfile ? 'edit' : 'activate'} specialties={specialties.data!}
          initial={current.data ? fromProfile(current.data) : undefined} defaultName={userName} needsCpf={!hasCpf}
          disabled={saving} error={error} onSubmit={save} />}
    </Modal>
  )
}
