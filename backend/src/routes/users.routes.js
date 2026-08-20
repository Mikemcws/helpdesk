import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { Users } from '../db/queries.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

function sanitize(user) {
  if (!user) return user;
  const { password, ...rest } = user;
  return rest;
}

// Usuário da empresa convida um colega para a mesma empresa
const inviteSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

router.post('/invite', authRequired, (req, res) => {
  if (!req.user.companyId) {
    return res.status(403).json({ error: 'Apenas usuários de uma empresa podem convidar colegas.' });
  }
  const parsed = inviteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Dados inválidos.', details: parsed.error.flatten() });
  }
  const { name, email, password } = parsed.data;

  const existing = Users.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'Já existe um usuário com este e-mail.' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const user = Users.create({ name, email, password: hashed, role: 'USER', companyId: req.user.companyId });
  res.status(201).json(sanitize(user));
});

// Admin de suporte cria outro admin de suporte
const createAdminSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

router.post('/admins', authRequired, adminOnly, (req, res) => {
  const parsed = createAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Dados inválidos.', details: parsed.error.flatten() });
  }
  const { name, email, password } = parsed.data;

  const existing = Users.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'Já existe um usuário com este e-mail.' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const user = Users.create({ name, email, password: hashed, role: 'ADMIN' });
  res.status(201).json(sanitize(user));
});

router.get('/me', authRequired, (req, res) => {
  const user = Users.withCompany(Users.findById(req.user.id));
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
  res.json(sanitize(user));
});

export default router;
