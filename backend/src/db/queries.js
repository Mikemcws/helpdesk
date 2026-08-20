import crypto from 'node:crypto';
import { db, nowIso } from './index.js';

function uuid() {
  return crypto.randomUUID();
}

// ---------- Companies ----------
export const Companies = {
  create({ name, cnpj }) {
    const id = uuid();
    db.prepare(`INSERT INTO companies (id, name, cnpj) VALUES (?, ?, ?)`).run(id, name, cnpj || null);
    return this.findById(id);
  },
  findById(id) {
    return db.prepare(`SELECT * FROM companies WHERE id = ?`).get(id);
  },
  listWithCounts() {
    return db
      .prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM users u WHERE u.companyId = c.id) as userCount,
          (SELECT COUNT(*) FROM tickets t WHERE t.companyId = c.id) as ticketCount
        FROM companies c
        ORDER BY c.createdAt DESC`
      )
      .all();
  },
};

// ---------- Users ----------
export const Users = {
  create({ name, email, password, role = 'USER', companyId = null }) {
    const id = uuid();
    db.prepare(
      `INSERT INTO users (id, name, email, password, role, companyId) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, name, email, password, role, companyId);
    return this.findById(id);
  },
  findById(id) {
    return db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
  },
  findByEmail(email) {
    return db.prepare(`SELECT * FROM users WHERE email = ?`).get(email);
  },
  withCompany(user) {
    if (!user) return user;
    if (!user.companyId) return { ...user, company: null };
    const company = Companies.findById(user.companyId);
    return { ...user, company };
  },
};

// ---------- Tickets ----------
export const Tickets = {
  create({ title, description, priority, companyId, createdById }) {
    const id = uuid();
    const ts = nowIso();
    db.prepare(
      `INSERT INTO tickets (id, title, description, priority, companyId, createdById, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, title, description, priority, companyId, createdById, ts, ts);
    return this.findById(id);
  },
  findById(id) {
    return db.prepare(`SELECT * FROM tickets WHERE id = ?`).get(id);
  },
  updateStatus(id, status) {
    db.prepare(`UPDATE tickets SET status = ?, updatedAt = ? WHERE id = ?`).run(status, nowIso(), id);
    return this.findById(id);
  },
  list({ role, companyId, status, filterCompanyId }) {
    let sql = `SELECT * FROM tickets WHERE 1=1`;
    const params = [];

    if (role !== 'ADMIN') {
      sql += ` AND companyId = ?`;
      params.push(companyId);
    } else if (filterCompanyId) {
      sql += ` AND companyId = ?`;
      params.push(filterCompanyId);
    }

    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY updatedAt DESC`;
    return db.prepare(sql).all(...params);
  },
  enrich(ticket) {
    if (!ticket) return ticket;
    const company = Companies.findById(ticket.companyId);
    const createdBy = Users.findById(ticket.createdById);
    const commentCount = db
      .prepare(`SELECT COUNT(*) as count FROM comments WHERE ticketId = ?`)
      .get(ticket.id).count;
    const { password, ...safeCreatedBy } = createdBy || {};
    return { ...ticket, company, createdBy: safeCreatedBy, commentCount };
  },
};

// ---------- Comments ----------
export const Comments = {
  create({ message, ticketId, authorId }) {
    const id = uuid();
    db.prepare(`INSERT INTO comments (id, message, ticketId, authorId) VALUES (?, ?, ?, ?)`).run(
      id,
      message,
      ticketId,
      authorId
    );
    return this.findById(id);
  },
  findById(id) {
    return db.prepare(`SELECT * FROM comments WHERE id = ?`).get(id);
  },
  listByTicket(ticketId) {
    const rows = db
      .prepare(`SELECT * FROM comments WHERE ticketId = ? ORDER BY createdAt ASC`)
      .all(ticketId);
    return rows.map((c) => {
      const author = Users.findById(c.authorId);
      const { password, ...safeAuthor } = author || {};
      return { ...c, author: safeAuthor };
    });
  },
  enrich(comment) {
    if (!comment) return comment;
    const author = Users.findById(comment.authorId);
    const { password, ...safeAuthor } = author || {};
    return { ...comment, author: safeAuthor };
  },
};
