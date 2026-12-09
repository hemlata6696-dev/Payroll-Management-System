require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
(async () => {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
  if (!email || !pw) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
  await db.query("INSERT IGNORE INTO users (email,password,role) VALUES (?,?,'admin')", [email, await bcrypt.hash(pw, 10)]);
  console.log('Admin ready:', email);
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
