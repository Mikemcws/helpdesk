import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, company, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside
        style={{
          width: 240,
          background: 'var(--ink)',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 16px',
          flexShrink: 0,
        }}
      >
        <div style={{ padding: '0 8px', marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
            Helpdesk<span style={{ color: 'var(--accent)' }}>.</span>
          </div>
          <div style={{ fontSize: 12, color: '#9aa0ac', marginTop: 4 }}>
            {isAdmin ? 'Painel de suporte' : company?.name || 'Minha empresa'}
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          <SidebarLink to="/dashboard" label="Chamados" />
          {isAdmin && <SidebarLink to="/empresas" label="Empresas" />}
        </nav>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: 16,
            marginTop: 16,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: 12, color: '#9aa0ac', marginBottom: 12 }}>{user?.email}</div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'transparent',
              color: '#e4e6eb',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Sair
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, background: 'var(--paper)', minWidth: 0 }}>{children}</main>
    </div>
  );
}

function SidebarLink({ to, label }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        padding: '10px 12px',
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 500,
        color: isActive ? '#fff' : '#b7bcc7',
        background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
      })}
    >
      {label}
    </NavLink>
  );
}
