// express to create a router
const express = require('express');
const router = express.Router();
// the functions of the controller
const { registerMember, loginMember, getMe, updatePassword } = require('../controllers/authController');
// the middleware that checks the token
const { protect } = require('../middlewares/authMiddleware');

// public routes (no token needed)
router.post('/register', registerMember);
router.post('/login', loginMember);

// private routes: protect runs first, then the controller
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

// export the router to mount it in server.js
module.exports = router;