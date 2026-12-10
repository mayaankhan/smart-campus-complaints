import { useEffect, useState } from 'react';
import { api, CATEGORIES, STATUSES } from './api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/admin/stats').then(setStats).catch((e) => setError(e.message)); }, []);

  if (!stats) return <p className="empty">{error || 'Loading…'}</p>;
  const count = (list, key) => list.find((x) => x._id === key)?.count || 0;
  const max = Math.max(1, ...stats.byCategory.map((c) => c.count));

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="panel"><b>{stats.total}</b>Total complaints</div>
        {STATUSES.map((s) => <div className="panel" key={s}><b>{count(stats.byStatus, s)}</b>{s}</div>)}
      </div>
      <section className="panel">
        <h3>Complaints by category</h3>
        {CATEGORIES.map((c) => (
          <div className="bar" key={c}>
            <span>{c}</span>
            <div><i style={{ width: `${(count(stats.byCategory, c) / max) * 100}%` }} /></div>
            <strong>{count(stats.byCategory, c)}</strong>
          </div>
        ))}
      </section>
    </>
  );
}
