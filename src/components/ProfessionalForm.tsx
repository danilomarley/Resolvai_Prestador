import { useState, type FormEvent, type ReactNode } from 'react'
import { digits, maskCnpj, maskCpf, maskPhone, states } from '../services/registrationForm'
import {
  buildProfessional, emptyProfessional, type FormMode, type ProfessionalFormValues,
} from '../services/professionalForm'
import type { ActivationInput, ProfessionalData, Specialty } from '../services/professionalApi'
import './ProfessionalForm.css'

export type ProfessionalSubmit = { data: ProfessionalData; activation: ActivationInput | null }

/**
 * Formulário profissional único: cadastro público, ativação de quem já tem conta e edição do perfil.
 * Os botões ficam com quem o usa (rodapé do modal ou fim do formulário) e se ligam pelo atributo `form`.
 */
export function ProfessionalForm({ id, mode, specialties, initial, defaultName = '', needsCpf = true, disabled, error, onSubmit, before }: {
  id: string
  mode: FormMode
  specialties: Specialty[]
  initial?: ProfessionalFormValues
  defaultName?: string
  /** Ativação de conta que já tem CPF: o campo some e a API reaproveita o existente. */
  needsCpf?: boolean
  disabled: boolean
  error?: string
  onSubmit: (result: ProfessionalSubmit) => void
  /** Campos extras no topo (e-mail e senha do cadastro público). */
  before?: ReactNode
}) {
  const [form, setForm] = useState<ProfessionalFormValues>(() => initial ?? emptyProfessional(defaultName))
  const [problem, setProblem] = useState('')
  const set = <K extends keyof ProfessionalFormValues>(field: K, value: ProfessionalFormValues[K]) =>
    setForm((current) => ({ ...current, [field]: value }))
  const toggle = (code: string) => set('especialidades', form.especialidades.includes(code)
    ? form.especialidades.filter((item) => item !== code) : [...form.especialidades, code])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = buildProfessional(form, mode, needsCpf)
    if ('error' in result) { setProblem(result.error); return }
    setProblem('')
    onSubmit(result)
  }

  const editing = mode === 'edit'
  const message = problem || error
  return (
    <form id={id} className="form-stack" onSubmit={submit} noValidate>
      <fieldset disabled={disabled} className="account-fields">
        <legend>Identificação</legend>
        <label>Nome completo<input name="name" required maxLength={200} autoComplete="name" value={form.name}
          onChange={(event) => {
            const name = event.target.value
            // O nome de exibição acompanha o nome enquanto a pessoa não o tiver editado.
            setForm((current) => ({ ...current, name, nomeExibicao: !editing && current.nomeExibicao === current.name ? name : current.nomeExibicao }))
          }} /></label>
        {before}
        {editing ? (
          <>
            <div className="account-field"><span className="muted">Tipo de pessoa</span><strong>{form.tipoPessoa === 'PF' ? 'Pessoa física' : 'Pessoa jurídica'}</strong></div>
            <div className="account-field"><span className="muted">{form.tipoPessoa === 'PF' ? 'CPF' : 'CNPJ'}</span>
              <strong>{form.tipoPessoa === 'PF' ? (form.cpf ? maskCpf(form.cpf) : '—') : maskCnpj(form.cnpj)}</strong></div>
          </>
        ) : (
          <>
            <label>Tipo de pessoa<select name="tipoPessoa" value={form.tipoPessoa}
              onChange={(event) => set('tipoPessoa', event.target.value as 'PF' | 'PJ')}>
              <option value="PF">Pessoa física (CPF)</option>
              <option value="PJ">Pessoa jurídica (CNPJ)</option>
            </select></label>
            {form.tipoPessoa === 'PF' && needsCpf && (
              <label>CPF<input name="cpf" required inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={form.cpf}
                onChange={(event) => set('cpf', maskCpf(event.target.value))} /></label>
            )}
            {form.tipoPessoa === 'PJ' && (
              <label>CNPJ<input name="cnpj" required inputMode="numeric" autoComplete="off" placeholder="00.000.000/0000-00" value={form.cnpj}
                onChange={(event) => set('cnpj', maskCnpj(event.target.value))} /></label>
            )}
            <small>O documento identifica sua conta e não pode ser alterado depois.</small>
          </>
        )}
        <label>Nome de exibição<input name="nomeExibicao" required maxLength={200} value={form.nomeExibicao}
          onChange={(event) => set('nomeExibicao', event.target.value)} aria-describedby={`${id}-display-hint`} /></label>
        <small id={`${id}-display-hint`}>Como os clientes vão ver você nas propostas.</small>
        <label>Telefone / WhatsApp<input name="telefone" required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={15}
          placeholder="(00) 00000-0000" value={maskPhone(form.telefone)} onChange={(event) => set('telefone', digits(event.target.value))} /></label>
      </fieldset>
      <fieldset disabled={disabled} className="account-fields">
        <legend>Onde você atua</legend>
        <div className="account-fields-row">
          <label>Cidade<input name="cidadeAtuacao" required maxLength={120} autoComplete="address-level2" placeholder="Ex.: Fortaleza"
            value={form.cidadeAtuacao} onChange={(event) => set('cidadeAtuacao', event.target.value)} /></label>
          <label>UF<select name="ufAtuacao" required value={form.ufAtuacao} onChange={(event) => set('ufAtuacao', event.target.value)}>
            <option value="" disabled>Selecione</option>
            {states.map((state) => <option key={state}>{state}</option>)}
          </select></label>
        </div>
        <label>Raio de atendimento (km)<input name="raio" required type="number" inputMode="numeric" min={1} max={200} step={1}
          value={form.raio} onChange={(event) => set('raio', event.target.value)} /></label>
        <small>Você recebe pedidos da sua cidade e das categorias que escolher abaixo.</small>
      </fieldset>
      <fieldset disabled={disabled} className="account-fields">
        <legend>Especialidades</legend>
        <div className="check-grid">
          {specialties.map((item) => (
            <label key={item.codigo} className="check-option">
              <input type="checkbox" checked={form.especialidades.includes(item.codigo)} onChange={() => toggle(item.codigo)} />
              <span>{item.nome}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={disabled} className="account-fields">
        <legend>Apresentação (opcional)</legend>
        <label>Sobre você<textarea name="bio" rows={3} maxLength={360} value={form.bio} onChange={(event) => set('bio', event.target.value)} /></label>
        <label>Registro profissional<input name="registroProfissional" maxLength={80} placeholder="CREA, CAU, MEI…" value={form.registroProfissional}
          onChange={(event) => set('registroProfissional', event.target.value)} /></label>
      </fieldset>
      {message && <p role="alert" className="form-error">{message}</p>}
    </form>
  )
}
