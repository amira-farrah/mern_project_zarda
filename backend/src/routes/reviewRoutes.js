// reviewRoutes.js: the urls of the reviews, they all start with /api/reviews (see server.js)
// why: reading the reviews is public, writing or changing a review needs a token and not to be suspended
const express = require('express'); // express to create a router
const router = express.Router(); // a mini app only for the review routes
const { getReviewsByEvent, createReview, updateReview, deleteReview } = require('../controllers/reviewController'); // the 4 functions
const { protect, notSuspended } = require('../middlewares/authMiddleware'); // token and suspension
router.get('/event/:eventId', getReviewsByEvent); // public: the reviews and the average of one event
router.post('/', protect, notSuspended, createReview); // only if I joined the event
router.put('/:id', protect, notSuspended, updateReview); // only the writer
router.delete('/:id', protect, notSuspended, deleteReview); // the writer or an admin
module.exports = router; // export the router to mount it in server.js