import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/login.css";
import { ProfessionalForm, type ProfessionalSubmit } from "../../components/ProfessionalForm";
import { getSpecialties, registerProvider } from '../../services/professionalApi';
import { useApi } from '../../services/useApi';

export function Cadastro() {
  const navigate = useNavigate();
  const specialties = useApi('specialties', (signal) => getSpecialties(signal));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister({ activation }: ProfessionalSubmit) {
    setError("");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Informe um e-mail válido.");
    if (password.length < 8) return setError("A senha deve ter de 8 a 128 caracteres.");
    if (password !== confirmPassword) return setError("As senhas não coincidem. Verifique e tente novamente.");
    if (!activation) return;
    try {
      setLoading(true);
      await registerProvider({ ...activation, email: email.trim(), password });
      navigate("/login", { state: { registered: true, email: email.trim() } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro ao criar a conta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-container">
      <div className="login-card login-card-wide">
        <header className="login-header">
          <div className="logo-container">
            <div className="logo-icon">R</div>
            <h1 className="logo-text">ResolvAI <small className="logo-tag">Prestador</small></h1>
          </div>
          <p>Crie sua conta de prestador e comece a receber pedidos.</p>
        </header>

        {specialties.error ? (
          <div role="alert" className="form-error">
            {specialties.error.message} <button type="button" className="text-button" onClick={specialties.retry}>Tentar novamente</button>
          </div>
        ) : !specialties.data ? <p role="status">Carregando…</p> : (
          <>
            <ProfessionalForm id="cadastro" mode="signup" specialties={specialties.data} disabled={loading} error={error}
              onSubmit={handleRegister}
              before={<>
                <label>E-mail<input type="email" name="email" maxLength={320} autoComplete="email" value={email}
                  onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required /></label>
                <label>Senha<input type="password" name="password" minLength={8} maxLength={128} autoComplete="new-password" value={password}
                  onChange={(e) => setPassword(e.target.value)} placeholder="Crie uma senha forte" required /></label>
                <label>Confirmar senha<input type="password" name="confirmPassword" minLength={8} maxLength={128} autoComplete="new-password"
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repita a senha" required /></label>
              </>} />
            <button type="submit" form="cadastro" className="btn-primary" disabled={loading} style={{ marginTop: "1rem" }}>
              {loading ? "Criando conta…" : "Criar conta"}
            </button>
          </>
        )}

        <div className="form-actions" style={{ justifyContent: "center", marginTop: "1.5rem" }}>
          <span style={{ fontSize: "0.875rem", color: "var(--color-muted)" }}>
            Já tem uma conta?{" "}
            <Link to="/login" className="forgot-password">Faça login</Link>
          </span>
        </div>
      </div>
    </main>
  );
}
