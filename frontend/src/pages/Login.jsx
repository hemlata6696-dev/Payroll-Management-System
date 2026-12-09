import { useState } from 'react';
import api, { msg } from '../api';
import { useAuth } from '../App';
import { inp, btn, Err } from '../ui';
export default function Login() {
  const { login } = useAuth();
  const [f, setF] = useState({ email: '', password: '' }), [err, setErr] = useState('');
  const submit = async e => { e.preventDefault(); setErr(''); try { const r = await api.post('/auth/login', f); login(r.data.token, r.data.user); } catch (x) { setErr(msg(x)); } };
  return (
    <form onSubmit={submit} className="bg-white rounded shadow p-6 max-w-sm mx-auto mt-24 space-y-3">
      <h1 className="text-xl font-semibold">Payroll Login</h1>
      <Err text={err} />
      <input className={inp} type="email" placeholder="Email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
      <input className={inp} type="password" placeholder="Password" required value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
      <button className={btn + ' w-full'}>Log in</button>
    </form>
  );
}
