import { useEffect, useState } from 'react';
import api, { msg } from '../api';
import { inp, btn2, Card, Table, Err } from '../ui';
const types = ['employees', 'payroll', 'attendance', 'tax'];
export default function Reports() {
  const [type, setType] = useState('employees'), [month, setMonth] = useState(new Date().toISOString().slice(0, 7)), [rows, setRows] = useState([]), [err, setErr] = useState('');
  useEffect(() => { setErr(''); api.get('/reports/' + type, { params: { month } }).then(r => setRows(r.data)).catch(x => setErr(msg(x))); }, [type, month]);
  const heads = rows[0] ? Object.keys(rows[0]) : [];
  const csv = () => {
    const text = [heads, ...rows.map(r => heads.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = `${type}-report.csv`; a.click();
  };
  return (
    <Card title="Reports">
      <div className="flex flex-wrap gap-2 mb-3 no-print">
        <select className={inp + ' !w-40'} value={type} onChange={e => setType(e.target.value)}>{types.map(t => <option key={t}>{t}</option>)}</select>
        {type !== 'employees' && <input className={inp + ' !w-44'} type="month" value={month} onChange={e => setMonth(e.target.value)} />}
        <button className={btn2} onClick={csv} disabled={!rows.length}>Export CSV</button>
        <button className={btn2} onClick={() => window.print()}>Print</button>
      </div>
      <Err text={err} />
      <Table heads={heads.length ? heads : ['No data']}>{rows.map((r, i) => <tr key={i}>{heads.map(h => <td key={h} className="p-2">{String(r[h] ?? '')}</td>)}</tr>)}</Table>
    </Card>
  );
}
