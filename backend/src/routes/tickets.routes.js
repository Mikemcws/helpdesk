import { Router } from 'express';
import { z } from 'zod';
import { Tickets, Comments } from '../db/queries.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

const STATUS_VALUES = ['ABERTO', 'EM_ANDAMENTO', 'AGUARDANDO_CLIENTE', 'RESOLVIDO', 'FECHADO'];
const PRIORITY_VALUES = ['BAIXA', 'MEDIA', 'ALTA', 'URGENTE'];

// Cria um novo chamado (apenas usuários de empresa)
const createTicketSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(5),
  priority: z.enum(PRIORITY_VALUES).optional(),
});

router.post('/', authRequired, (req, res) => {
  if (req.user.role !== 'USER' || !req.user.companyId) {
    return res.status(403).json({ error: 'Apenas usuários de uma empresa podem abrir chamados.' });
  }
  const parsed = createTicketSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Dados inválidos.', details: parsed.error.flatten() });
  }
  const { title, description, priority } = parsed.data;

  const ticket = Tickets.create({
    title,
    description,
    priority: priority || 'MEDIA',
    companyId: req.user.companyId,
    createdById: req.user.id,
  });

  res.status(201).json(Tickets.enrich(ticket));
});

// Lista chamados: admin vê todos (com filtros); usuário vê só os da própria empresa
router.get('/', authRequired, (req, res) => {
  const { status, companyId } = req.query;
  const tickets = Tickets.list({
    role: req.user.role,
    companyId: req.user.companyId,
    status: status || null,
    filterCompanyId: companyId || null,
  });
  res.json(tickets.map(Tickets.enrich));
});

// Detalhe de um chamado + comentários
router.get('/:id', authRequired, (req, res) => {
  const ticket = Tickets.findById(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Chamado não encontrado.' });

  if (req.user.role !== 'ADMIN' && ticket.companyId !== req.user.companyId) {
    return res.status(403).json({ error: 'Você não tem acesso a este chamado.' });
  }

  const enriched = Tickets.enrich(ticket);
  const comments = Comments.listByTicket(ticket.id);
  res.json({ ...enriched, comments });
});

// Apenas admin pode alterar o status do chamado
const statusSchema = z.object({ status: z.enum(STATUS_VALUES) });

router.patch('/:id/status', authRequired, adminOnly, (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Status inválido.', details: parsed.error.flatten() });
  }

  const ticket = Tickets.findById(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Chamado não encontrado.' });

  const updated = Tickets.updateStatus(req.params.id, parsed.data.status);
  res.json(Tickets.enrich(updated));
});

// Adiciona comentário: admin ou usuário da empresa dona do chamado
const commentSchema = z.object({ message: z.string().min(1) });

router.post('/:id/comments', authRequired, (req, res) => {
  const parsed = commentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Mensagem inválida.' });
  }

  const ticket = Tickets.findById(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Chamado não encontrado.' });

  if (req.user.role !== 'ADMIN' && ticket.companyId !== req.user.companyId) {
    return res.status(403).json({ error: 'Você não tem acesso a este chamado.' });
  }

  const comment = Comments.create({
    message: parsed.data.message,
    ticketId: ticket.id,
    authorId: req.user.id,
  });

  res.status(201).json(Comments.enrich(comment));
});

export default router;
