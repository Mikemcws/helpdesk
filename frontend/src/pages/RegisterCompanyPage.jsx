import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './auth.css';

export default function RegisterCompanyPage() {
  const { registerCompany } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    companyName: '',
    cnpj: '',
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerCompany(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Não foi possível concluir o cadastro.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div className="auth-logo">
          Helpdesk<span>.</span>
        </div>
        <div className="auth-subtitle">
          Cadastre sua empresa e crie o usuário administrador da conta.
        </div>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="companyName">Nome da empresa</label>
            <input
              id="companyName"
              value={form.companyName}
              onChange={(e) => update('companyName', e.target.value)}
              placeholder="Acme Ltda"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="cnpj">CNPJ (opcional)</label>
            <input
              id="cnpj"
              value={form.cnpj}
              onChange={(e) => update('cnpj', e.target.value)}
              placeholder="00.000.000/0001-00"
            />
          </div>
          <div className="field">
            <label htmlFor="name">Seu nome</label>
            <input
              id="name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Seu nome completo"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="email">Seu e-mail</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="voce@empresa.com"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              placeholder="Mínimo 6 caracteres"
              minLength={6}
              required
            />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <div className="auth-footer">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </div>
      </div>
    </div>
  );
}
