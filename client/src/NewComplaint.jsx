import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, CATEGORIES } from './api';

export default function NewComplaint() {
  const go = useNavigate();
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api('/complaints', 'POST', Object.fromEntries(new FormData(e.target)));
      go('/');
    } catch (err) { setError(err.message); }
  };

  return (
    <>
      <h1>New complaint</h1>
      <form className="panel" onSubmit={submit}>
        <label>Category
          <select name="category" required defaultValue="">
            <option value="" disabled>Choose a category</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Title<input name="title" required maxLength="100" /></label>
        <label>Location (building, room or lab)<input name="location" required maxLength="100" /></label>
        <label>Description<textarea name="description" rows="5" required maxLength="1000" /></label>
        {error && <p className="error">{error}</p>}
        <button>Submit complaint</button>
      </form>
    </>
  );
}
