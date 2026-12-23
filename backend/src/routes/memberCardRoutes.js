// memberCardRoutes.js: the urls of the member cards, they all start with /api/cards (see server.js)
// why: /me is always my own card (no id to change in the url), the full list is only for the admins
const express = require('express'); // express to create a router
const router = express.Router(); // a mini app only for the card routes
const { getMyCard, updateMyCard, getAllCards } = require('../controllers/memberCardController'); // the 3 functions
const { protect, authorize, notSuspended } = require('../middlewares/authMiddleware'); // token, role, suspension
router.get('/me', protect, getMyCard); // my card, a suspended member can still read it
router.put('/me', protect, notSuspended, updateMyCard); // change my phone and bio
router.get('/', protect, authorize('ADMIN', 'SUPER_ADMIN'), getAllCards); // all the cards
module.exports = router; // export the router to mount it in server.js