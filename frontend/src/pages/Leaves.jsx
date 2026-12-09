import { useEffect, useState } from 'react';
import api, { msg } from '../api';
import { useAuth } from '../App';
import { inp, btn, btn2, Card, Table, Err } from '../ui';
export default function Leaves() {
  const { user } = useAuth(), staff = user.role !== 'employee';
  const [rows, setRows] = useState([]), [bal, setBal] = useState(null), [err, setErr] = useState('');
  const [f, setF] = useState({ type: 'casual', from_date: '', to_date: '', reason: '' });
  const load = () => { api.get('/leaves').then(r => setRows(r.data)); if (!staff) api.get('/leaves/balance').then(r => setBal(r.data)); };
  useEffect(() => { load(); }, []);
  const apply = async e => { e.preventDefault(); setErr(''); try { await api.post('/leaves', f); setF({ ...f, from_date: '', to_date: '', reason: '' }); load(); } catch (x) { setErr(msg(x)); } };
  const decide = async (id, status) => { await api.put('/leaves/' + id, { status }); load(); };
  return (<>
    {!staff && <Card title="Apply for leave">
      {bal && <p className="text-sm mb-2">Balance: {bal.left} of {bal.total} days left</p>}
      <Err text={err} />
      <form onSubmit={apply} className="flex flex-wrap gap-2">
        <select className={inp + ' !w-32'} value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>{['casual', 'sick', 'earned'].map(t => <option key={t}>{t}</option>)}</select>
        <input className={inp + ' !w-40'} type="date" required value={f.from_date} onChange={e => setF({ ...f, from_date: e.target.value })} />
        <input className={inp + ' !w-40'} type="date" required value={f.to_date} onChange={e => setF({ ...f, to_date: e.target.value })} />
        <input className={inp + ' !w-56'} placeholder="Reason" value={f.reason} onChange={e => setF({ ...f, reason: e.target.value })} />
        <button className={btn}>Apply</button>
      </form></Card>}
    <Card title="Leave requests">
      <Table heads={['Employee', 'Type', 'From', 'To', 'Days', 'Reason', 'Status', '']}>
        {rows.map(l => <tr key={l.id}><td className="p-2">{l.name}</td><td>{l.type}</td><td>{l.from_date}</td><td>{l.to_date}</td><td>{l.days}</td><td>{l.reason}</td><td>{l.status}</td>
          <td className="space-x-1">{staff && l.status === 'pending' && <><button className={btn2} onClick={() => decide(l.id, 'approved')}>Approve</button><button className={btn2} onClick={() => decide(l.id, 'rejected')}>Reject</button></>}</td></tr>)}
      </Table>
    </Card>
  </>);
}
