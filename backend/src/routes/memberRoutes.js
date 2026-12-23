// memberRoutes.js: the urls to manage the members, they all start with /api/members (see server.js)
// why: every route here needs a token (protect) and a high role (authorize), a normal member can't use them
const express = require("express"); // express to create a router
const router = express.Router(); // a mini app only for the member routes
const { getMembers, getMemberById, changeRole, transferSuperAdmin, suspendMember, unsuspendMember, deleteMember } = require("../controllers/memberController"); // the 7 functions
const { protect, authorize, notSuspended } = require("../middlewares/authMiddleware"); // token, role, suspension
router.get("/", protect, authorize("ADMIN", "SUPER_ADMIN"), getMembers); // reading only, so no notSuspended
router.get("/:id", protect, authorize("ADMIN", "SUPER_ADMIN"), getMemberById); // one member + his role history
router.put("/:id/role", protect, authorize("SUPER_ADMIN"), notSuspended, changeRole); // only the super admin changes roles
router.put("/:id/transfer", protect, authorize("SUPER_ADMIN"), notSuspended, transferSuperAdmin); // only the super admin gives his role
router.put("/:id/suspend", protect, authorize("ADMIN", "SUPER_ADMIN"), notSuspended, suspendMember); // suspend a member
router.put("/:id/unsuspend", protect, authorize("ADMIN", "SUPER_ADMIN"), notSuspended, unsuspendMember); // end a suspension
router.delete("/:id", protect, authorize("ADMIN", "SUPER_ADMIN"), notSuspended, deleteMember); // delete a member with no activity
module.exports = router; // export the router to mount it in server.js