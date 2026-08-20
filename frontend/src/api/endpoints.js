import { api } from './client';

export const AuthAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
  registerCompany: (payload) => api.post('/auth/register-company', payload).then((r) => r.data),
};

export const UsersAPI = {
  me: () => api.get('/users/me').then((r) => r.data),
  invite: (payload) => api.post('/users/invite', payload).then((r) => r.data),
  createAdmin: (payload) => api.post('/users/admins', payload).then((r) => r.data),
};

export const TicketsAPI = {
  list: (params) => api.get('/tickets', { params }).then((r) => r.data),
  get: (id) => api.get(`/tickets/${id}`).then((r) => r.data),
  create: (payload) => api.post('/tickets', payload).then((r) => r.data),
  updateStatus: (id, status) => api.patch(`/tickets/${id}/status`, { status }).then((r) => r.data),
  addComment: (id, message) => api.post(`/tickets/${id}/comments`, { message }).then((r) => r.data),
};

export const CompaniesAPI = {
  list: () => api.get('/companies').then((r) => r.data),
};
