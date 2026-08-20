import { Router } from 'express';
import { Companies } from '../db/queries.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

// Apenas admins de suporte podem listar todas as empresas cadastradas
router.get('/', authRequired, adminOnly, (req, res) => {
  res.json(Companies.listWithCounts());
});

export default router;
