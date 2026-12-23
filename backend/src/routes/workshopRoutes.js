// workshopRoutes.js: the urls of the workshops, they all start with /api/workshops (see server.js)
// why: reading the workshops of an approved event is public, adding or changing needs a token and not to be suspended
const express = require('express'); // express to create a router
const router = express.Router(); // a mini app only for the workshop routes
const { getWorkshopsByEvent, createWorkshop, updateWorkshop, deleteWorkshop } = require('../controllers/workshopController'); // the 4 functions
const { protect, notSuspended } = require('../middlewares/authMiddleware'); // token and suspension (the role is checked in the controller)
router.get('/event/:eventId', getWorkshopsByEvent); // public: the workshops of one event
router.post('/', protect, notSuspended, createWorkshop); // owner of the event or admin
router.put('/:id', protect, notSuspended, updateWorkshop); // owner of the event or admin
router.delete('/:id', protect, notSuspended, deleteWorkshop); // owner of the event or admin
module.exports = router; // export the router to mount it in server.js