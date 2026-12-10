import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { api } from './api';
import Auth from './Auth';
import Complaints from './Complaints';
import NewComplaint from './NewComplaint';
import Dashboard from './Dashboard';
import Users from './Users';
import './styles.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    if (loading) api('/auth/me').then(setUser).catch(() => { }).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="empty">Loading…</p>;
  if (!user) return <Auth onLogin={setUser} />;

  const admin = user.role === 'admin';
  const logout = () => { localStorage.removeItem('token'); setUser(null); history.replaceState(null, '', '/'); };

  return (
    <div className="shell">
      <aside>
        <h2>Campus Complaints</h2>
        <nav>
          {admin && <NavLink to="/" end>Dashboard</NavLink>}
          <NavLink to={admin ? '/complaints' : '/'} end>{admin ? 'Complaints' : 'My complaints'}</NavLink>
          {admin ? <NavLink to="/users">Users</NavLink> : <NavLink to="/new">New complaint</NavLink>}
        </nav>
        <div className="who">
          <span>{user.name} ({admin ? 'Staff' : 'Student'})</span>
          <button className="ghost" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main>
        <Routes>
          <Route path="/" element={admin ? <Dashboard /> : <Complaints user={user} />} />
          {admin && <Route path="/complaints" element={<Complaints user={user} />} />}
          {admin && <Route path="/users" element={<Users me={user} />} />}
          {!admin && <Route path="/new" element={<NewComplaint />} />}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
