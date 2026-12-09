# Payroll Management System
React + Tailwind (frontend) | Express (backend) | MySQL | JWT auth

## Setup
1. Install Node 18+ and MySQL 8+.
2. Create the database: `mysql -u root -p < backend/schema.sql`
3. Backend:
   ```
   cd backend
   cp .env.example .env     # edit DB password and JWT_SECRET
   npm install
   npm run seed             # creates the first admin user
   npm run dev              # http://localhost:5000
   ```
4. Frontend (new terminal):
   ```
   cd frontend
   npm install
   npm run dev              # http://localhost:5173
   ```
5. Log in with ADMIN_EMAIL / ADMIN_PASSWORD from `.env`.

## Roles
- admin: everything, including deleting employees and creating HR users
- hr: employees, attendance, leaves, payroll, reports
- employee: own payslips, own attendance, apply for leave

New employees get a login automatically (password you type, or `Welcome@123`).
Create an HR user: `POST /api/auth/users {email,password,role:"hr"}` (admin token).

## API (all under /api, JWT in `Authorization: Bearer <token>`)
| Method | Path | Who |
|---|---|---|
| POST | /auth/login | public |
| GET | /auth/me | any |
| POST | /auth/users | admin |
| GET | /employees?search=&department_id= | admin, hr |
| POST / PUT /:id / DELETE /:id | /employees | admin, hr (delete: admin) |
| PUT | /employees/:id/increment {percent} | admin, hr |
| GET / POST | /employees/departments | admin, hr |
| GET ?month=&employee_id= / POST | /attendance | any (POST: admin, hr) |
| GET / POST | /leaves | any |
| PUT | /leaves/:id {status} | admin, hr |
| GET | /leaves/balance | any |
| GET ?month= | /payroll | any (employee sees own) |
| POST | /payroll/process {month} | admin, hr |
| PUT | /payroll/:id {bonus, other_ded} | admin, hr |
| PUT | /payroll/:id/pay | admin, hr |
| GET | /payroll/:id/pdf | owner, admin, hr |
| GET | /dashboard | any |
| GET | /reports/:employees\|payroll\|attendance\|tax?month= | admin, hr |

## Payroll rules (simplified, check with your accountant)
- 26 working days. Absent day = (basic + allowances) / 26 deducted.
- Overtime = hours above 8/day x (basic/26/8) x 1.5.
- PF = 12% of basic, capped at wage 15,000. ESI = 0.75% if gross <= 21,000.
- TDS: India new regime FY 2025-26 slabs, 75,000 standard deduction, no tax up to 12L taxable, 4% cess. Rules change yearly: edit `backend/services/payroll.js`.
