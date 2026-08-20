# Helpdesk

Sistema de helpdesk multiempresa: cada empresa se cadastra, seus usuários abrem chamados de suporte técnico, e a equipe de suporte (admin) acompanha, muda o status e comenta nos chamados.

## Stack

- **Backend:** Node.js + Express + SQLite (via `better-sqlite3`) + JWT + bcrypt
- **Frontend:** React + Vite + React Router + Axios

## Estrutura

```
helpdesk/
  backend/     API REST (porta 3001)
  frontend/    Interface web (porta 5173 em dev)
```

## Como rodar

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed     # cria o usuário admin inicial (admin@helpdesk.com / admin123)
npm run dev       # inicia o servidor com auto-reload em http://localhost:3001
```

### 2. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev       # inicia em http://localhost:5173
```

Acesse **http://localhost:5173** no navegador.

## Contas

- **Admin de suporte** (criado pelo seed): `admin@helpdesk.com` / `admin123`
  Pode ver todos os chamados de todas as empresas, mudar status e comentar.

- **Empresas**: cadastre-se pela tela de "Cadastro" — isso cria a empresa e o primeiro usuário dela. Esse usuário pode abrir chamados, ver os chamados da própria empresa e comentar.

## Funcionalidades

- Cadastro de empresa + autenticação (login/JWT)
- Usuário de empresa abre chamados (título, descrição, prioridade)
- Usuário de empresa e admin comentam nos chamados
- Admin muda o status do chamado (Aberto → Em andamento → Aguardando cliente → Resolvido → Fechado)
- Cada empresa só vê os próprios chamados; admin vê todos
- Listagem de empresas cadastradas (admin)

## Rotas da API

| Método | Rota | Quem pode | Descrição |
|---|---|---|---|
| POST | `/api/auth/register-company` | público | Cadastra empresa + usuário |
| POST | `/api/auth/login` | público | Login |
| GET | `/api/users/me` | autenticado | Dados do usuário logado |
| POST | `/api/users/invite` | usuário de empresa | Convida colega para a mesma empresa |
| POST | `/api/users/admins` | admin | Cria outro admin de suporte |
| POST | `/api/tickets` | usuário de empresa | Abre chamado |
| GET | `/api/tickets` | autenticado | Lista chamados (filtra por empresa se não-admin) |
| GET | `/api/tickets/:id` | autenticado | Detalhe do chamado + comentários |
| PATCH | `/api/tickets/:id/status` | admin | Muda status |
| POST | `/api/tickets/:id/comments` | autenticado | Adiciona comentário |
| GET | `/api/companies` | admin | Lista empresas cadastradas |

## Banco de dados

SQLite local (`backend/data.db`), criado automaticamente na primeira execução, usando o módulo `node:sqlite` **nativo do Node.js** (não precisa compilar nada, não precisa instalar Visual Studio/build tools, funciona igual em Windows, Mac e Linux). Requer Node.js 22.13+ (confira com `node -v`).

Ao rodar, você verá um aviso como:
```
ExperimentalWarning: SQLite is an experimental feature and might change at any time
```
Isso é normal e não impede o funcionamento — é só um aviso do Node porque o módulo ainda não foi 100% estabilizado. Pode ignorar.

## Produção

Antes de colocar em produção:
- Troque `JWT_SECRET` no `.env` por um valor forte e secreto.
- Sirva o frontend buildado (`npm run build` dentro de `frontend/`) atrás de um servidor HTTP/HTTPS.
- Ative HTTPS e configure CORS no backend para o domínio real do frontend.
