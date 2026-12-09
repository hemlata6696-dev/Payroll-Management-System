import { useEffect, useState } from 'react';
import api, { msg } from '../api';
import { useAuth } from '../App';
import { inp, btn, Card, Table, Err } from '../ui';
const today = new Date().toISOString().slice(0, 10);
export default function Attendance() {
  const { user } = useAuth(), staff = user.role !== 'employee';
  const [month, setMonth] = useState(today.slice(0, 7)), [rows, setRows] = useState([]), [emps, setEmps] = useState([]), [err, setErr] = useState('');
  const [f, setF] = useState({ employee_id: '', date: today, hours: 8, status: 'present' });
  const load = () => api.get('/attendance', { params: { month } }).then(r => setRows(r.data));
  useEffect(() => { load(); }, [month]);
  useEffect(() => { if (staff) api.get('/employees').then(r => setEmps(r.data)); }, []);
  const save = async e => { e.preventDefault(); setErr(''); try { await api.post('/attendance', f); load(); } catch (x) { setErr(msg(x)); } };
  const total = rows.reduce((s, r) => s + Number(r.hours), 0);
  return (<>
    {staff && <Card title="Mark attendance">
      <Err text={err} />
      <form onSubmit={save} className="flex flex-wrap gap-2 items-end">
        <select className={inp + ' !w-48'} required value={f.employee_id} onChange={e => setF({ ...f, employee_id: e.target.value })}><option value="">Employee</option>{emps.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <input className={inp + ' !w-40'} type="date" required value={f.date} onChange={e => setF({ ...f, date: e.target.value })} />
        <select className={inp + ' !w-32'} value={f.status} onChange={e => setF({ ...f, status: e.target.value, hours: e.target.value === 'present' ? 8 : 0 })}>{['present', 'absent', 'holiday', 'leave'].map(s => <option key={s}>{s}</option>)}</select>
        <input className={inp + ' !w-24'} type="number" step="0.5" min="0" max="24" value={f.hours} onChange={e => setF({ ...f, hours: e.target.value })} />
        <button className={btn}>Save</button>
      </form></Card>}
    <Card title="Attendance records">
      <input className={inp + ' !w-44 mb-3'} type="month" value={month} onChange={e => setMonth(e.target.value)} />
      <Table heads={['Date', 'Employee', 'Status', 'Hours', 'Overtime']}>
        {rows.map(r => <tr key={r.id}><td className="p-2">{r.date}</td><td>{r.name}</td><td>{r.status}</td><td>{r.hours}</td><td>{Math.max(0, r.hours - 8)}</td></tr>)}
      </Table>
      <p className="text-sm mt-2">Total hours: {total}</p>
    </Card>
  </>);
}
