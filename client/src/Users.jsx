import { useEffect, useState } from 'react';
import { api } from './api';

export default function Users({ me }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/admin/users').then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    const form = e.target;
    try { setError(''); await api('/admin/users', 'POST', Object.fromEntries(new FormData(form))); form.reset(); load(); }
    catch (err) { setError(err.message); }
  };
  const toggle = (u) => api(`/admin/users/${u._id}`, 'PATCH', { active: !u.active }).then(load).catch((e) => setError(e.message));

  return (
    <>
      <h1>Users</h1>
      <form className="panel row" onSubmit={add}>
        <label>Staff name<input name="name" required /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength="8" required autoComplete="new-password" /></label>
        <button>Add staff</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="panel scroll">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Access</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role === 'admin' ? 'Staff' : 'Student'}</td>
                <td>{u._id !== me._id && <button className={u.active ? 'danger' : 'ghost'} onClick={() => toggle(u)}>{u.active ? 'Deactivate' : 'Activate'}</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
