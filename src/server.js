require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cricketRoutes = require('./routes/cricket');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors()); // lock this down to your real domain(s) before going live
app.use(express.json());

// Protect your own free-tier API quota from being drained by abusive
// traffic to YOUR server (separate from CricketData's own rate limit).
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Cricket App API is running' });
});

app.use('/api/cricket', cricketRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// Generic error handler (catches anything unexpected)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🏏 Cricket App backend running on http://localhost:${PORT}`);
});