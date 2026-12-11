require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

(async () => {
  const sql = fs.readFileSync(path.join(__dirname, '../schema.sql'), 'utf8')
    .split('\n')
    .filter(l => !l.trim().startsWith('--'))
    .join('\n');
  const statements = sql.split(';').map(s => s.trim()).filter(Boolean)
    .filter(s => !/^(CREATE DATABASE|USE)\b/i.test(s));
  for (const s of statements) {
    await db.query(s);
    console.log('OK:', s.slice(0, 40).replace(/\s+/g, ' '));
  }
  console.log('Tables created');
  process.exit(0);
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });