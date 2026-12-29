// express to create a router
const express = require('express');
const router = express.Router();
// the functions of the controller
const { registerMember, loginMember, getMe, updatePassword } = require('../controllers/authController');
// the middleware that checks the token
const { protect } = require('../middlewares/authMiddleware');
// S9 challenge 2: a limit of requests, here on the login so nobody can try 1000 passwords
const { rateLimit } = require('express-rate-limit'); // with {} like in its docs, the old way gives a warning
const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 10, // 10 tries per minute for each ip, like in S9
  message: { message: 'Too many tries, wait 1 minute' } // json like my other errors
});

// public routes (no token needed)
router.post('/register', registerMember);
router.post('/login', loginLimiter, loginMember); // the limiter runs before the controller

// private routes: protect runs first, then the controller
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

// export the router to mount it in server.js
module.exports = router;