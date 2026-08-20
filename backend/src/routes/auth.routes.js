import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Companies, Users } from '../db/queries.js';

const router = Router();

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      companyId: user.companyId,
      email: user.email,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function sanitize(user) {
  if (!user) return user;
  const { password, ...rest } = user;
  return rest;
}

// Cadastro de uma nova empresa + usuário administrador dessa empresa (cliente)
const registerCompanySchema = z.object({
  companyName: z.string().min(2),
  cnpj: z.string().optional(),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

router.post('/register-company', (req, res) => {
  const parsed = registerCompanySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Dados inválidos.', details: parsed.error.flatten() });
  }
  const { companyName, cnpj, name, email, password } = parsed.data;

  const existing = Users.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'Já existe um usuário com este e-mail.' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const company = Companies.create({ name: companyName, cnpj });
  const user = Users.create({ name, email, password: hashed, role: 'USER', companyId: company.id });

  const token = signToken(user);
  res.status(201).json({ token, user: sanitize(user), company: { id: company.id, name: company.name } });
});

// Login (serve tanto para usuários de empresa quanto para admins de suporte)
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Dados inválidos.' });
  }
  const { email, password } = parsed.data;

  const user = Users.findByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
  }
  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
  }

  const company = user.companyId ? Companies.findById(user.companyId) : null;
  const token = signToken(user);
  res.json({ token, user: sanitize(user), company: company ? { id: company.id, name: company.name } : null });
});

export default router;
