import bcrypt from 'bcryptjs';
import { Users } from './queries.js';

function main() {
  const email = 'admin@helpdesk.com';
  const existing = Users.findByEmail(email);
  if (existing) {
    console.log('Admin já existe:', email);
    return;
  }

  const password = bcrypt.hashSync('admin123', 10);
  const admin = Users.create({
    name: 'Administrador do Suporte',
    email,
    password,
    role: 'ADMIN',
  });

  console.log('Admin de suporte criado com sucesso:');
  console.log('  E-mail:', admin.email);
  console.log('  Senha:  admin123');
}

main();
