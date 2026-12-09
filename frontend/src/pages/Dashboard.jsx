import { useEffect, useState } from 'react';
import api, { money } from '../api';
import { Card } from '../ui';
const Stat = ({ l, v }) => <div className="bg-white rounded shadow p-4"><p className="text-gray-500 text-sm">{l}</p><p className="text-2xl font-semibold">{v}</p></div>;
export default function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/dashboard').then(r => setD(r.data)); }, []);
  if (!d) return <p>Loading...</p>;
  if (d.leave) return <div className="grid sm:grid-cols-3 gap-4"><Stat l="Leave left" v={d.leave.left} /><Stat l="Leave used" v={d.leave.used} /><Stat l="Pending requests" v={d.pending_leaves} /></div>;
  return (<>
    <div className="grid sm:grid-cols-3 gap-4 mb-4">
      <Stat l="Active employees" v={d.employees} /><Stat l="Departments" v={d.departments} /><Stat l="Pending leave approvals" v={d.pending_leaves} />
      <Stat l="Monthly salary expense" v={money(d.monthly_salary_expense)} /><Stat l={`Payroll net (${d.month})`} v={money(d.payroll_total)} /><Stat l="Pending payments" v={d.pending_payments} />
    </div>
    <Card title="Employees by department">{d.by_department.map(x => <p key={x.name} className="text-sm">{x.name}: {x.count}</p>)}</Card>
  </>);
}
