import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
api.interceptors.response.use(r => r, e => {
  if (e.response?.status === 401 && !e.config.url.includes('/auth/login')) { localStorage.clear(); location.href = '/login'; }
  return Promise.reject(e);
});
export const msg = e => e.response?.data?.message || 'Something went wrong';
export const openPdf = async id => { const r = await api.get(`/payroll/${id}/pdf`, { responseType: 'blob' }); window.open(URL.createObjectURL(r.data)); };
export const money = n => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export default api;