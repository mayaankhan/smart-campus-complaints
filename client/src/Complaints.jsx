import { useEffect, useState } from 'react';
import { api, CATEGORIES, STATUSES } from './api';

const Filter = ({ label, value, options, onChange }) => (
  <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{label}</option>
    {options.map((o) => <option key={o}>{o}</option>)}
  </select>
);

function Track({ status }) {
  const steps = ['Pending', 'In Progress', status === 'Rejected' ? 'Rejected' : 'Resolved'];
  const at = steps.indexOf(status);
  return (
    <ol className={`track ${status === 'Rejected' ? 'bad' : ''}`}>
      {steps.map((s, i) => <li key={s} className={i <= at ? 'done' : ''}>{s}</li>)}
    </ol>
  );
}

export default function Complaints({ user }) {
  const admin = user.role === 'admin';
  const [list, setList] = useState(null);
  const [staff, setStaff] = useState([]);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/complaints?' + new URLSearchParams({ status, category })).then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [status, category]);
  useEffect(() => {
    if (admin) api('/admin/users').then((u) => setStaff(u.filter((x) => x.role === 'admin' && x.active))).catch((e) => setError(e.message));
  }, []);

  const send = async (path, method, body) => {
    try { setError(''); await api(path, method, body); await load(); }
    catch (e) { setError(e.message); }
  };
  const submit = (path, method) => (e) => { e.preventDefault(); send(path, method, Object.fromEntries(new FormData(e.target))); };

  return (
    <>
      <h1>{admin ? 'All complaints' : 'My complaints'}</h1>
      <div className="filters">
        <Filter label="All statuses" value={status} options={STATUSES} onChange={setStatus} />
        <Filter label="All categories" value={category} options={CATEGORIES} onChange={setCategory} />
      </div>
      {error && <p className="error">{error}</p>}
      {list?.length === 0 && <p className="empty">No complaints to show.</p>}
      {list?.map((c) => (
        <article className="panel" key={c._id}>
          <header>
            <h3>{c.title}</h3>
            <strong className="id">{c.complaintId}</strong>
          </header>
          <p className="meta">
            {c.category} at {c.location}, filed {new Date(c.createdAt).toLocaleDateString()}
            {admin && ` by ${c.student?.name} (${c.student?.email})`}
          </p>
          <p>{c.description}</p>
          <Track status={c.status} />
          {c.assignedTo && <p><b>Assigned to:</b> {c.assignedTo.name}</p>}
          {c.resolution && <p><b>Resolution details:</b> {c.resolution}</p>}
          {c.feedback && <p><b>Feedback:</b> {c.feedback.rating}/5 {c.feedback.comment}</p>}

          {admin && (
            <form key={c.updatedAt} className="row" onSubmit={submit(`/complaints/${c._id}`, 'PATCH')}>
              <label>Status
                <select name="status" defaultValue={c.status}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              </label>
              <label>Assign to
                <select name="assignedTo" defaultValue={c.assignedTo?._id || ''}>
                  <option value="">Unassigned</option>
                  {staff.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </label>
              <label className="wide">Resolution details<input name="resolution" defaultValue={c.resolution} maxLength="1000" /></label>
              <button>Save changes</button>
            </form>
          )}

          {!admin && c.status === 'Resolved' && !c.feedback && (
            <form className="row" onSubmit={submit(`/complaints/${c._id}/feedback`, 'POST')}>
              <label>Rating
                <select name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
              </label>
              <label className="wide">Comment<input name="comment" maxLength="500" /></label>
              <button>Send feedback</button>
            </form>
          )}

          {(admin || c.status === 'Pending') && (
            <button className="danger" onClick={() => confirm('Delete this complaint?') && send(`/complaints/${c._id}`, 'DELETE')}>Delete</button>
          )}
        </article>
      ))}
    </>
  );
}
