const BASE = 'http://localhost:5000/api';

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { localStorage.removeItem('token'); location.assign('/'); }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const CATEGORIES = ['Classroom Maintenance', 'Laboratory Equipment', 'Electricity', 'Internet Connectivity', 'Cleanliness', 'Administrative', 'Other'];
export const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
