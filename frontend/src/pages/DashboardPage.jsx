import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge, { STATUS_MAP } from '../components/StatusBadge';
import PriorityBadge, { PRIORITY_MAP } from '../components/PriorityBadge';
import CreateTicketModal from '../components/CreateTicketModal';
import { TicketsAPI } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { formatDate, shortId } from '../utils/format';
import './dashboard.css';

const PRIORITY_COLOR = {
  BAIXA: 'var(--text-muted)',
  MEDIA: 'var(--info)',
  ALTA: 'var(--warning)',
  URGENTE: 'var(--danger)',
};

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await TicketsAPI.list(statusFilter ? { status: statusFilter } : {});
      setTickets(data);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(payload) {
    await TicketsAPI.create(payload);
    setShowModal(false);
    load();
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <div className="page-title">Chamados</div>
          <div className="page-subtitle">
            {isAdmin
              ? 'Acompanhe e atualize os chamados abertos por todas as empresas.'
              : 'Acompanhe os chamados de suporte da sua empresa.'}
          </div>
        </div>
        {!isAdmin && (
          <button className="btn-accent" onClick={() => setShowModal(true)}>
            + Novo chamado
          </button>
        )}
      </div>

      <div className="filters-row">
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Todos os status</option>
          {Object.entries(STATUS_MAP).map(([key, val]) => (
            <option key={key} value={key}>
              {val.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Carregando chamados...</div>
      ) : tickets.length === 0 ? (
        <div className="empty-state">
          Nenhum chamado encontrado.
          {!isAdmin && ' Clique em "Novo chamado" para abrir o primeiro.'}
        </div>
      ) : (
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="ticket-card"
              onClick={() => navigate(`/chamados/${ticket.id}`)}
              role="button"
              tabIndex={0}
            >
              <div
                className="ticket-priority-bar"
                style={{ background: PRIORITY_COLOR[ticket.priority] || 'var(--border)' }}
              />
              <div className="ticket-card-body">
                <div className="ticket-card-top">
                  <span className="ticket-id mono">#{shortId(ticket.id)}</span>
                  <StatusBadge status={ticket.status} />
                  <PriorityBadge priority={ticket.priority} />
                </div>
                <div className="ticket-title">{ticket.title}</div>
                <div className="ticket-meta">
                  {isAdmin && <span>{ticket.company?.name}</span>}
                  <span>Aberto por {ticket.createdBy?.name}</span>
                  <span className="mono">{formatDate(ticket.updatedAt)}</span>
                  <span>
                    {ticket.commentCount} {ticket.commentCount === 1 ? 'comentário' : 'comentários'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <CreateTicketModal onClose={() => setShowModal(false)} onCreate={handleCreate} />
      )}
    </Layout>
  );
}
