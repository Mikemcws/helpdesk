import { useState } from 'react';

export default function CreateTicketModal({ onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIA');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onCreate({ title, description, priority });
    } catch (err) {
      setError(err.response?.data?.error || 'Não foi possível abrir o chamado.');
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">Abrir novo chamado</div>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="title">Título</label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resumo curto do problema"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="description">Descrição</label>
            <textarea
              id="description"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o problema com detalhes: o que aconteceu, quando, e o que já foi tentado."
              required
            />
          </div>
          <div className="field">
            <label htmlFor="priority">Prioridade</label>
            <select
              id="priority"
              className="filter-select"
              style={{ width: '100%' }}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="BAIXA">Baixa</option>
              <option value="MEDIA">Média</option>
              <option value="ALTA">Alta</option>
              <option value="URGENTE">Urgente</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-accent" disabled={loading}>
              {loading ? 'Abrindo...' : 'Abrir chamado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
