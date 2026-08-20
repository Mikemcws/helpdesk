import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge, { STATUS_MAP } from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { TicketsAPI } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { formatDate, shortId } from '../utils/format';
import './ticketDetail.css';

export default function TicketDetailPage() {
  const { id } = useParams();
  const { isAdmin, user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await TicketsAPI.get(id);
      setTicket(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Não foi possível carregar o chamado.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleStatusChange(e) {
    const newStatus = e.target.value;
    setUpdatingStatus(true);
    try {
      await TicketsAPI.updateStatus(id, newStatus);
      await load();
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      await TicketsAPI.addComment(id, message.trim());
      setMessage('');
      await load();
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="detail-wrap">Carregando...</div>
      </Layout>
    );
  }

  if (error || !ticket) {
    return (
      <Layout>
        <div className="detail-wrap">
          <Link to="/dashboard" className="back-link">
            ← Voltar
          </Link>
          <div className="error-box">{error || 'Chamado não encontrado.'}</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="detail-wrap">
        <Link to="/dashboard" className="back-link">
          ← Voltar para chamados
        </Link>

        <div className="detail-header">
          <div className="detail-top-row">
            <span className="ticket-id mono">#{shortId(ticket.id)}</span>
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <div className="detail-title">{ticket.title}</div>
          <div className="detail-description">{ticket.description}</div>

          <div className="detail-meta-grid">
            <div>
              <div className="meta-label">Empresa</div>
              <div className="meta-value">{ticket.company?.name}</div>
            </div>
            <div>
              <div className="meta-label">Aberto por</div>
              <div className="meta-value">{ticket.createdBy?.name}</div>
            </div>
            <div>
              <div className="meta-label">Criado em</div>
              <div className="meta-value mono" style={{ fontWeight: 500 }}>
                {formatDate(ticket.createdAt)}
              </div>
            </div>
            <div>
              <div className="meta-label">Atualizado em</div>
              <div className="meta-value mono" style={{ fontWeight: 500 }}>
                {formatDate(ticket.updatedAt)}
              </div>
            </div>
          </div>

          {isAdmin && (
            <div style={{ marginTop: 18, paddingTop: 18, borderTop: '1px dashed var(--border)' }}>
              <div className="meta-label" style={{ marginBottom: 8 }}>
                Alterar status
              </div>
              <select
                className="status-control"
                value={ticket.status}
                onChange={handleStatusChange}
                disabled={updatingStatus}
              >
                {Object.entries(STATUS_MAP).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="section-label">
          Comentários ({ticket.comments?.length || 0})
        </div>

        <div className="comment-list">
          {ticket.comments?.length === 0 && (
            <div style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
              Nenhum comentário ainda.
            </div>
          )}
          {ticket.comments?.map((comment) => (
            <div
              key={comment.id}
              className={`comment-item ${comment.author?.role === 'ADMIN' ? 'admin' : ''}`}
            >
              <div className="comment-top">
                <div className="comment-author">
                  {comment.author?.name}
                  {comment.author?.role === 'ADMIN' && <span className="role-tag">SUPORTE</span>}
                </div>
                <div className="comment-time mono">{formatDate(comment.createdAt)}</div>
              </div>
              <div className="comment-message">{comment.message}</div>
            </div>
          ))}
        </div>

        <form className="comment-form" onSubmit={handleAddComment}>
          <textarea
            className="textarea"
            placeholder="Escreva um comentário..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="btn-accent" style={{ alignSelf: 'flex-end' }} disabled={sending}>
            {sending ? 'Enviando...' : 'Comentar'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
