import { createContext, useContext, useState } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import Leaves from './pages/Leaves';
import Payroll from './pages/Payroll';
import Reports from './pages/Reports';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const nav = useNavigate();
  const login = (token, u) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(u)); setUser(u); nav('/'); };
  const logout = () => { localStorage.clear(); setUser(null); nav('/login'); };
  const staff = user && user.role !== 'employee';
  const links = [['/', 'Dashboard'], staff && ['/employees', 'Employees'], ['/attendance', 'Attendance'], ['/leaves', 'Leaves'], ['/payroll', user?.role === 'employee' ? 'Payslips' : 'Payroll'], staff && ['/reports', 'Reports']].filter(Boolean);
  const guard = el => user ? el : <Navigate to="/login" />;
  return (
    <Ctx.Provider value={{ user, login, logout }}>
      {user && <nav className="bg-indigo-700 text-white flex flex-wrap items-center gap-4 px-4 py-2">
        <b>Payroll</b>
        {links.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'underline' : 'opacity-80'}>{t}</NavLink>)}
        <span className="ml-auto text-sm">{user.email} ({user.role})</span>
        <button onClick={logout} className="bg-white text-indigo-700 rounded px-2 py-0.5 text-sm">Logout</button>
      </nav>}
      <main className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/" element={guard(<Dashboard />)} />
          <Route path="/employees" element={staff ? <Employees /> : <Navigate to="/" />} />
          <Route path="/attendance" element={guard(<Attendance />)} />
          <Route path="/leaves" element={guard(<Leaves />)} />
          <Route path="/payroll" element={guard(<Payroll />)} />
          <Route path="/reports" element={staff ? <Reports /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </Ctx.Provider>
  );
}
