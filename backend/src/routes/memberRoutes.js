// memberRoutes.js: the urls to manage the members, they all start with /api/members (see server.js)
// why: every route here needs a token (protect) and a high role (authorize), a normal member can't use them
const express = require('express'); // express to create a router
const router = express.Router(); // a mini app only for the member routes
const { getMembers, getMemberById, changeRole, transferSuperAdmin } = require('../controllers/memberController'); // the 4 functions
const { protect, authorize } = require('../middlewares/authMiddleware'); // protect = token, authorize = role
router.get('/', protect, authorize('ADMIN', 'SUPER_ADMIN'), getMembers); // admins and super admin see the members
router.get('/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), getMemberById); // one member + his role history
router.put('/:id/role', protect, authorize('SUPER_ADMIN'), changeRole); // only the super admin changes roles
router.put('/:id/transfer', protect, authorize('SUPER_ADMIN'), transferSuperAdmin); // only the super admin gives his role
module.exports = router; // export the router to mount it in server.js