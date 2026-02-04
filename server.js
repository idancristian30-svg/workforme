/**
 * WorkforMe Backend API
 * Node.js + Express.js + PostgreSQL
 * 
 * Pentru a rula:
 * 1. npm install
 * 2. Configurează DATABASE_URL în .env
 * 3. npm run dev
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minute
  max: 100 // max 100 requests per window
});
app.use(limiter);

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/workforme'
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'Token necesar' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token invalid' });
    req.user = user;
    next();
  });
};

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    
    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email deja înregistrat' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password, avatar, points, rating, created_at)
       VALUES ($1, $2, $3, $4, $5, 100, 0, NOW())
       RETURNING id, name, email, phone, avatar, points, rating, created_at`,
      [name, email, phone, hashedPassword, `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`]
    );
    
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({ user, token });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Eroare la înregistrare' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Email sau parolă incorectă' });
    }
    
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Email sau parolă incorectă' });
    }
    
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    // Remove password from response
    delete user.password;
    
    res.json({ user, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Eroare la autentificare' });
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, avatar, points, rating, review_count, 
              balance, is_premium, completed_jobs, created_jobs, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Utilizator negăsit' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Eroare la încărcarea utilizatorului' });
  }
});

// ==================== JOBS ROUTES ====================

// Get all jobs
app.get('/api/jobs', async (req, res) => {
  try {
    const { category, search, status = 'open', limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT j.*, 
             u.name as creator_name, u.avatar as creator_avatar, 
             u.rating as creator_rating, u.review_count as creator_review_count,
             (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applicants_count
      FROM jobs j
      JOIN users u ON j.created_by = u.id
      WHERE j.status = $1
    `;
    const params = [status];
    let paramIndex = 2;
    
    if (category && category !== 'all') {
      query += ` AND j.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    if (search) {
      query += ` AND (j.title ILIKE $${paramIndex} OR j.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    query += ` ORDER BY j.urgent DESC, j.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Eroare la încărcarea joburilor' });
  }
});

// Get single job
app.get('/api/jobs/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT j.*, 
              u.name as creator_name, u.avatar as creator_avatar,
              u.rating as creator_rating, u.review_count as creator_review_count
       FROM jobs j
       JOIN users u ON j.created_by = u.id
       WHERE j.id = $1`,
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job negăsit' });
    }
    
    // Get applicants
    const applicants = await pool.query(
      `SELECT a.*, u.name, u.avatar, u.rating, u.review_count
       FROM applications a
       JOIN users u ON a.user_id = u.id
       WHERE a.job_id = $1`,
      [req.params.id]
    );
    
    const job = result.rows[0];
    job.applicants = applicants.rows;
    
    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Eroare la încărcarea jobului' });
  }
});

// Create job
app.post('/api/jobs', authenticateToken, async (req, res) => {
  try {
    const { title, category, description, price, duration, location, urgent } = req.body;
    
    const result = await pool.query(
      `INSERT INTO jobs (title, category, description, price, duration, location, urgent, created_by, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'open', NOW())
       RETURNING *`,
      [title, category, description, price, duration, location, urgent || false, req.user.id]
    );
    
    // Update user's created_jobs count
    await pool.query(
      'UPDATE users SET created_jobs = created_jobs + 1 WHERE id = $1',
      [req.user.id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Eroare la crearea jobului' });
  }
});

// Apply to job
app.post('/api/jobs/:id/apply', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;
    const jobId = req.params.id;
    
    // Check if already applied
    const existing = await pool.query(
      'SELECT id FROM applications WHERE job_id = $1 AND user_id = $2',
      [jobId, req.user.id]
    );
    
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Ai aplicat deja la acest job' });
    }
    
    const result = await pool.query(
      `INSERT INTO applications (job_id, user_id, message, status, created_at)
       VALUES ($1, $2, $3, 'pending', NOW())
       RETURNING *`,
      [jobId, req.user.id, message]
    );
    
    // Create notification for job owner
    const job = await pool.query('SELECT created_by, title FROM jobs WHERE id = $1', [jobId]);
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, job_id, created_at)
       VALUES ($1, 'application', 'Aplicație nouă', $2, $3, NOW())`,
      [job.rows[0].created_by, `Cineva a aplicat la "${job.rows[0].title}"`, jobId]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ error: 'Eroare la aplicare' });
  }
});

// ==================== NOTIFICATIONS ROUTES ====================

// Get notifications
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM notifications 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [req.user.id]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Eroare la încărcarea notificărilor' });
  }
});

// Mark notification as read
app.patch('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    
    res.json({ success: true });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Eroare' });
  }
});

// ==================== PAYMENTS ROUTES ====================

// Get user balance and transactions
app.get('/api/payments/balance', authenticateToken, async (req, res) => {
  try {
    const user = await pool.query(
      'SELECT balance FROM users WHERE id = $1',
      [req.user.id]
    );
    
    const transactions = await pool.query(
      `SELECT * FROM transactions 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 20`,
      [req.user.id]
    );
    
    res.json({
      balance: user.rows[0].balance,
      transactions: transactions.rows
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ error: 'Eroare' });
  }
});

// Withdraw funds
app.post('/api/payments/withdraw', authenticateToken, async (req, res) => {
  try {
    const { amount, iban } = req.body;
    
    // Check balance
    const user = await pool.query(
      'SELECT balance FROM users WHERE id = $1',
      [req.user.id]
    );
    
    if (user.rows[0].balance < amount) {
      return res.status(400).json({ error: 'Sold insuficient' });
    }
    
    // Create withdrawal
    await pool.query(
      `INSERT INTO transactions (user_id, type, amount, description, iban, status, created_at)
       VALUES ($1, 'withdrawal', $2, 'Retragere fonduri', $3, 'pending', NOW())`,
      [req.user.id, amount, iban]
    );
    
    // Update balance
    await pool.query(
      'UPDATE users SET balance = balance - $1 WHERE id = $2',
      [amount, req.user.id]
    );
    
    res.json({ success: true, message: 'Retragere inițiată. Vei primi banii în 1-3 zile lucrătoare.' });
  } catch (error) {
    console.error('Withdraw error:', error);
    res.status(500).json({ error: 'Eroare la retragere' });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 WorkforMe API running on port ${PORT}`);
});

module.exports = app;
