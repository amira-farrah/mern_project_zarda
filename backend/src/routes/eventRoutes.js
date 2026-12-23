// eventRoutes.js: the urls of the events, they all start with /api/events (see server.js)
// why: reading the approved events is public, everything else needs a token, and changing needs not to be suspended
const express = require('express'); // express to create a router
const router = express.Router(); // a mini app only for the event routes
const { getEvents, getMyEvents, getPendingEvents, getEventById, createEvent, updateEvent, deleteEvent, changeEventStatus, joinEvent, leaveEvent } = require('../controllers/eventController'); // the 10 functions
const { protect, authorize, notSuspended } = require('../middlewares/authMiddleware'); // token, role, suspension
router.get('/', getEvents); // public: the approved events
router.get('/mine', protect, getMyEvents); // before /:id, or express thinks 'mine' is an id
router.get('/pending', protect, authorize('ADMIN', 'SUPER_ADMIN'), getPendingEvents); // before /:id too
router.get('/:id', getEventById); // public: one approved event
router.post('/', protect, notSuspended, createEvent); // propose an event
router.put('/:id', protect, notSuspended, updateEvent); // owner or admin
router.delete('/:id', protect, notSuspended, deleteEvent); // owner or admin
router.put('/:id/status', protect, authorize('ADMIN', 'SUPER_ADMIN'), notSuspended, changeEventStatus); // approve or reject
router.post('/:id/join', protect, notSuspended, joinEvent); // join an event
router.post('/:id/leave', protect, notSuspended, leaveEvent); // leave an event
module.exports = router; // export the router to mount it in server.js