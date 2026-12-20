const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
// my auth routes (register, login, me)
const authRoutes = require('./routes/authRoutes');

// read the .env file first
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// the front-end addresses that are allowed to call my API
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      // postman has no origin so we let it pass
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Origin blocked by CORS_ORIGINS'));
    }
  })
);

// to read the json sent in the body
app.use(express.json());

// show each request in the terminal
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// to check if the api and the database are working
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// every route of authRoutes starts with /api/auth
app.use('/api/auth', authRoutes);

// connect to the database first, then start the server
(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Zarda API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Critical server startup error:', err.message);
    process.exit(1);
  }
})();