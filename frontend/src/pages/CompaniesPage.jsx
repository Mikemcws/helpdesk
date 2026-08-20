import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { CompaniesAPI } from '../api/endpoints';
import './dashboard.css';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    CompaniesAPI.list()
      .then(setCompanies)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="page-header">
        <div>
          <div className="page-title">Empresas</div>
          <div className="page-subtitle">Empresas cadastradas na plataforma.</div>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Carregando...</div>
      ) : companies.length === 0 ? (
        <div className="empty-state">Nenhuma empresa cadastrada ainda.</div>
      ) : (
        <div className="ticket-list">
          {companies.map((c) => (
            <div key={c.id} className="ticket-card" style={{ padding: '16px 20px' }}>
              <div className="ticket-card-body" style={{ padding: 0 }}>
                <div className="ticket-title">{c.name}</div>
                <div className="ticket-meta">
                  {c.cnpj && <span>CNPJ: {c.cnpj}</span>}
                  <span>{c.userCount} usuário(s)</span>
                  <span>{c.ticketCount} chamado(s)</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
