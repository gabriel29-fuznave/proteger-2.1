require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const PDFDocument = require('pdfkit');

const connectionString = process.env.DATABASE_URL || 'postgresql://gkuser:gkpass@localhost:5432/gk_epaz';
const pool = new Pool({ connectionString });

const db = {
  query: (text, params) => pool.query(text, params)
};

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

async function ensureAdmin() {
  try {
    const res = await db.query('SELECT * FROM users WHERE email=$1', ['admin@gk.com']);
    if (res.rows.length === 0) {
      const hashed = await bcrypt.hash('admin123', 10);
      await db.query('INSERT INTO users(id,email,password,role) VALUES($1,$2,$3,$4)', [uuidv4(), 'admin@gk.com', hashed, 'admin']);
      console.log('Admin user created: admin@gk.com / admin123');
    }
  } catch (err) {
    console.error('Error creating admin', err);
  }
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'No token' });
  const token = auth.split(' ')[1];
  try {
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing' });
  try {
    const r = await db.query('SELECT * FROM users WHERE email=$1', [email]);
    if (r.rows.length === 0) return res.status(401).json({ error: 'Invalid' });
    const user = r.rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server' });
  }
});

app.post('/api/students', authMiddleware, async (req, res) => {
  const { name, birthdate, school } = req.body;
  const id = uuidv4();
  try {
    await db.query('INSERT INTO students(id,name,birthdate,school) VALUES($1,$2,$3,$4)', [id, name, birthdate, school]);
    res.json({ id, name, birthdate, school });
  } catch (err) { console.error(err); res.status(500).json({ error: 'DB' }); }
});

app.get('/api/students', authMiddleware, async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM students ORDER BY created_at DESC');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: 'DB' }); }
});

app.post('/api/cases', authMiddleware, async (req, res) => {
  const { student_id, reporter, description, date_reported, confidentiality } = req.body;
  const id = uuidv4();
  try {
    await db.query('INSERT INTO cases(id,student_id,reporter,description,date_reported,confidentiality) VALUES($1,$2,$3,$4,$5,$6)', [id, student_id, reporter, description, date_reported || new Date(), confidentiality !== undefined ? confidentiality : true]);
    res.json({ id });
  } catch (err) { console.error(err); res.status(500).json({ error: 'DB' }); }
});

app.get('/api/cases', authMiddleware, async (req, res) => {
  try {
    const r = await db.query('SELECT cases.*, students.name as student_name FROM cases LEFT JOIN students ON cases.student_id=students.id ORDER BY cases.created_at DESC');
    res.json(r.rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'DB' }); }
});

app.get('/api/cases/:id/report', authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const r = await db.query('SELECT cases.*, students.name as student_name FROM cases LEFT JOIN students ON cases.student_id=students.id WHERE cases.id=$1', [id]);
    if (r.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    const c = r.rows[0];
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=case_${id}.pdf`);
    doc.text('Relatório de Caso');
    doc.moveDown();
    doc.text(`ID: ${c.id}`);
    doc.text(`Estudante: ${c.student_name || '—'}`);
    doc.text(`Repórter: ${c.reporter}`);
    doc.text(`Data: ${c.date_reported}`);
    doc.moveDown();
    doc.text('Descrição:');
    doc.text(c.description || '—');
    doc.end();
    doc.pipe(res);
  } catch (err) { console.error(err); res.status(500).json({ error: 'DB' }); }
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

(async () => {
  try { await ensureAdmin(); } catch(e){}
  app.listen(PORT, () => console.log('Server running on', PORT));
})();
