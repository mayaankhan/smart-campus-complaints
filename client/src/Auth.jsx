import { useState } from 'react';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await api(`/auth/${register ? 'register' : 'login'}`, 'POST', Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', data.token);
      onLogin(data.user);
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="auth">
      <section>
        <h1>Smart Campus Complaints</h1>
        <p>Report a problem on campus and follow it until it is fixed.</p>
      </section>
      <form className="panel" onSubmit={submit}>
        <h2>{register ? 'Create student account' : 'Log in'}</h2>
        {register && <label>Full name<input name="name" required maxLength="60" /></label>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required minLength="8" /></label>
        {error && <p className="error">{error}</p>}
        <button>{register ? 'Create account' : 'Log in'}</button>
        <button type="button" className="ghost" onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'I already have an account' : 'Register as a student'}
        </button>
      </form>
    </div>
  );
}
