import { useEffect, useState } from 'react';
import api, { msg, money, openPdf } from '../api';
import { useAuth } from '../App';
import { inp, btn, btn2, Card, Table, Err } from '../ui';
export default function Payroll() {
  const { user } = useAuth(), staff = user.role !== 'employee';
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)), [rows, setRows] = useState([]), [info, setInfo] = useState(''), [err, setErr] = useState('');
  const load = () => api.get('/payroll', { params: { month } }).then(r => setRows(r.data));
  useEffect(() => { load(); }, [month]);
  const run = async fn => { setErr(''); setInfo(''); try { const r = await fn(); setInfo(r?.data?.message || ''); load(); } catch (x) { setErr(msg(x)); } };
  const adjust = p => { const bonus = prompt('Bonus amount', p.bonus); if (bonus === null) return; const other = prompt('Other deductions', p.other_ded); if (other === null) return; run(() => api.put('/payroll/' + p.id, { bonus: +bonus, other_ded: +other })); };
  const total = rows.reduce((s, r) => s + Number(r.net), 0);
  return (
    <Card title={staff ? 'Monthly payroll' : 'My payslips'}>
      <div className="flex flex-wrap gap-2 mb-3 no-print">
        {staff && <><input className={inp + ' !w-44'} type="month" value={month} onChange={e => setMonth(e.target.value)} />
          <button className={btn} onClick={() => confirm(`Process payroll for ${month}? Pending entries will be recalculated.`) && run(() => api.post('/payroll/process', { month }))}>Process payroll</button></>}
        <button className={btn2} onClick={() => window.print()}>Print</button>
      </div>
      <Err text={err} />{info && <p className="text-green-700 text-sm mb-2">{info}</p>}
      <Table heads={['Month', 'Employee', 'Basic', 'Allow.', 'Bonus', 'OT', 'LOP', 'Gross', 'PF', 'ESI', 'TDS', 'Other', 'Net', 'Status', '']}>
        {rows.map(p => <tr key={p.id}><td className="p-2">{p.month}</td><td>{p.name}</td>{['basic', 'allowances', 'bonus', 'overtime', 'lop', 'gross', 'pf', 'esi', 'tds', 'other_ded', 'net'].map(k => <td key={k}>{money(p[k])}</td>)}<td>{p.status}</td>
          <td className="p-2 whitespace-nowrap space-x-1 no-print">
            <button className={btn2} onClick={() => openPdf(p.id)}>Payslip PDF</button>
            {staff && p.status === 'pending' && <><button className={btn2} onClick={() => adjust(p)}>Adjust</button><button className={btn2} onClick={() => run(() => api.put(`/payroll/${p.id}/pay`))}>Mark paid</button></>}
          </td></tr>)}
      </Table>
      {staff && <p className="text-sm mt-2">Total net payable: {money(total)}</p>}
    </Card>
  );
}
