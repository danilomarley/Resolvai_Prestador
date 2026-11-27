import { useState } from 'react'
import { Modal } from './Modal'
import { ProfessionalForm, type ProfessionalSubmit } from './ProfessionalForm'
import { LoadError } from './ui'
import { useProvider } from './providerContext'
import { useApi } from '../services/useApi'
import { ApiError } from '../services/api'
import { getProfessional, getSpecialties, updateProfessional } from '../services/professionalApi'
import { fromProfile } from '../services/professionalForm'

/** Perfil do prestador: dados profissionais, cidade de atuação e especialidades (PATCH /fornecedores/me). */
export function ProfileModal({ onClose }: { onClose: () => void }) {
  const { token, reloadProfile, bump, notify } = useProvider()
  const specialties = useApi('specialties', (signal) => getSpecialties(signal))
  const current = useApi(`professional:${token}`, (signal) => getProfessional(token, signal))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save({ data }: ProfessionalSubmit) {
    if (saving) return
    setSaving(true)
    setError('')
    try {
      await updateProfessional(token, data)
      reloadProfile()
      bump()
      notify('Perfil atualizado.')
      onClose()
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Não foi possível salvar. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const failure = specialties.error ?? current.error
  const ready = specialties.data && current.data
  return (
    <Modal size="lg" title="Meu perfil" onClose={onClose} dismissible={!saving}
      footer={<button type="submit" form="perfil" className="button button-primary" disabled={saving || !ready}>{saving ? 'Salvando…' : 'Salvar perfil'}</button>}>
      {failure ? <LoadError error={failure} onRetry={() => { specialties.retry(); current.retry() }} />
        : !ready ? <p role="status">Carregando…</p>
        : <ProfessionalForm id="perfil" mode="edit" specialties={specialties.data!} initial={fromProfile(current.data!)}
          disabled={saving} error={error} onSubmit={save} />}
    </Modal>
  )
}
