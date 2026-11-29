require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, isDBConnected } = require('./config/db');
const { initDemoStore } = require('./seed/demoStore');

const authRoutes = require('./routes/authRoutes');
const workerRoutes = require('./routes/workerRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const miscRoutes = require('./routes/miscRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    exposedHeaders: ['X-SkillConnect-Mode'],
  })
);
app.use(express.json({ limit: '5mb' }));

app.use((req, res, next) => {
  res.setHeader('X-SkillConnect-Mode', isDBConnected() ? 'mongodb' : 'demo');
  next();
});

app.get('/api/health', (req, res) => {
  const connected = isDBConnected();
  res.json({
    ok: true,
    service: 'SkillConnect API',
    mode: connected ? 'mongodb' : 'demo',
    dbConnected: connected,
    message: connected
      ? 'Connected to MongoDB database.'
      : 'Running in documented Demo Mode (in-memory sample data). Set MONGO_URI in server/.env for persistent MongoDB storage.',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', miscRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

async function startServer() {
  const connected = await connectDB();
  if (!connected) {
    initDemoStore();
    console.log('[DemoStore] Seeded 10 Chennai workers, 9 categories, 5 customers, 8 bookings, reviews & notifications.');
  }
  app.listen(PORT, () => {
    console.log(`[SkillConnect] Server running on http://localhost:${PORT} (${connected ? 'MongoDB' : 'Demo Mode'})`);
  });
}

startServer();

