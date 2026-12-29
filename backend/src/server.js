// server.js: the start of my api, it loads everything and starts the server
const express = require('express'); // express to create the app
const dotenv = require('dotenv'); // to read the .env file
const cors = require('cors'); // to choose which front-end can call my api
const mongoose = require('mongoose'); // to know if the database is connected (health route)
const connectDB = require('./config/db'); // my function to connect to atlas
const authRoutes = require('./routes/authRoutes'); // my auth routes (register, login, me)
const memberRoutes = require('./routes/memberRoutes'); // my member routes (list, roles, transfer)
const eventRoutes = require('./routes/eventRoutes'); // my event routes (list, propose, approve, join)
const workshopRoutes = require('./routes/workshopRoutes'); // the routes of the workshops
const reviewRoutes = require('./routes/reviewRoutes'); // the routes of the reviews
const memberCardRoutes = require('./routes/memberCardRoutes'); // the routes of the member cards
dotenv.config(); // read the .env file first
const app = express(); // create the app
app.set('trust proxy', 1); // render is behind a proxy, so the limit of the login must read the real ip of the user
const PORT = process.env.PORT || 5000; // the port from .env, or 5000
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173') // the front-end addresses allowed to call my api
  .split(',') // a list separated by commas
  .map((o) => o.trim()); // remove the spaces
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return cb(null, true); // thunder client has no origin so we let it pass
      }
      cb(new Error('Origin blocked by CORS_ORIGINS')); // any other site is blocked
    }
  })
);
app.use(express.json()); // to read the json sent in the body
app.use((req, res, next) => { // show each request in the terminal
  console.log(`${req.method} ${req.url}`);
  next();
});
app.get('/api/health', (req, res) => { // to check if the api and the database are working
  res.status(200).json({
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected', // 1 = connected
    uptimeSeconds: Math.floor(process.uptime()) // how long the server is running
  });
});
app.use('/api/auth', authRoutes); // every route of authRoutes starts with /api/auth
app.use('/api/members', memberRoutes); // every route of memberRoutes starts with /api/members
app.use('/api/events', eventRoutes); // every route of eventRoutes starts with /api/events
app.use('/api/workshops', workshopRoutes); // every workshop url starts with /api/workshops
app.use('/api/reviews', reviewRoutes); // every review url starts with /api/reviews
app.use('/api/cards', memberCardRoutes); // every card url starts with /api/cards
(async () => { // connect to the database first, then start the server
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Zarda API running on http://localhost:${PORT}`);
    });
  } catch (err) { // no database = no api, so we stop
    console.error('Critical server startup error:', err.message);
    process.exit(1);
  }
})();