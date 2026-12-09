import { useEffect, useState } from 'react';
import api, { msg, money } from '../api';
import { useAuth } from '../App';
import { inp, btn, btn2, Card, Table, Err } from '../ui';
const blank = { name: '', email: '', phone: '', department_id: '', designation: '', join_date: '', basic: '', allowances: 0, status: 'active', password: '' };
const fields = [['name', 'Name'], ['email', 'Email', 'email'], ['phone', 'Phone'], ['designation', 'Designation'], ['join_date', 'Join date', 'date'], ['basic', 'Basic salary', 'number'], ['allowances', 'Allowances', 'number']];
export default function Employees() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]), [deps, setDeps] = useState([]), [q, setQ] = useState(''), [dep, setDep] = useState(''), [f, setF] = useState(null), [err, setErr] = useState('');
  const load = () => api.get('/employees', { params: { search: q, department_id: dep } }).then(r => setRows(r.data));
  const loadDeps = () => api.get('/employees/departments').then(r => setDeps(r.data));
  useEffect(() => { load(); }, [q, dep]);
  useEffect(() => { loadDeps(); }, []);
  const save = async e => {
    e.preventDefault(); setErr('');
    try { f.id ? await api.put('/employees/' + f.id, f) : await api.post('/employees', f); setF(null); load(); } catch (x) { setErr(msg(x)); }
  };
  const del = async id => { if (confirm('Delete this employee and all their records?')) { await api.delete('/employees/' + id); load(); } };
  const inc = async id => { const p = prompt('Increment % on basic salary'); if (p) try { await api.put(`/employees/${id}/increment`, { percent: +p }); load(); } catch (x) { alert(msg(x)); } };
  const addDep = async () => { const name = prompt('Department name'); if (name) try { await api.post('/employees/departments', { name }); loadDeps(); } catch (x) { alert(msg(x)); } };
  return (<>
    <Card>
      <div className="flex flex-wrap gap-2">
        <input className={inp + ' !w-56'} placeholder="Search name, email, designation" value={q} onChange={e => setQ(e.target.value)} />
        <select className={inp + ' !w-44'} value={dep} onChange={e => setDep(e.target.value)}><option value="">All departments</option>{deps.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <button className={btn} onClick={() => { setErr(''); setF(blank); }}>Add employee</button>
        <button className={btn2} onClick={addDep}>Add department</button>
      </div>
    </Card>
    {f && <Card title={f.id ? 'Edit employee' : 'New employee'}>
      <form onSubmit={save} className="grid sm:grid-cols-3 gap-3">
        <div className="sm:col-span-3"><Err text={err} /></div>
        {fields.map(([k, l, t = 'text']) => <label key={k} className="text-sm">{l}<input className={inp} type={t} step="any" required={['name', 'email', 'basic'].includes(k)} value={f[k] ?? ''} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>)}
        <label className="text-sm">Department<select className={inp} value={f.department_id ?? ''} onChange={e => setF({ ...f, department_id: e.target.value })}><option value="">None</option>{deps.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label className="text-sm">Status<select className={inp} value={f.status} onChange={e => setF({ ...f, status: e.target.value })}><option>active</option><option>inactive</option></select></label>
        {!f.id && <label className="text-sm">Login password (default Welcome@123)<input className={inp} type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></label>}
        <div className="sm:col-span-3 flex gap-2"><button className={btn}>Save</button><button type="button" className={btn2} onClick={() => setF(null)}>Cancel</button></div>
      </form></Card>}
    <Card>
      <Table heads={['Name', 'Email', 'Department', 'Designation', 'Joined', 'Basic', 'Allowances', 'Status', '']}>
        {rows.map(e => <tr key={e.id}>
          <td className="p-2">{e.name}</td><td>{e.email}</td><td>{e.department || '-'}</td><td>{e.designation}</td><td>{e.join_date}</td><td>{money(e.basic)}</td><td>{money(e.allowances)}</td><td>{e.status}</td>
          <td className="p-2 whitespace-nowrap space-x-1">
            <button className={btn2} onClick={() => { setErr(''); setF({ ...e, password: '' }); }}>Edit</button>
            <button className={btn2} onClick={() => inc(e.id)}>Increment</button>
            {user.role === 'admin' && <button className={btn2} onClick={() => del(e.id)}>Delete</button>}
          </td></tr>)}
      </Table>
      {!rows.length && <p className="text-sm text-gray-500 mt-2">No employees found.</p>}
    </Card>
  </>);
}
