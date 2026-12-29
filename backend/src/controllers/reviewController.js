// reviewController.js: the reviews of the events (a member gives a rating from 1 to 5)
// why: after joining an event a member says what he thought, and everybody sees the reviews and the average
const Review = require("../models/reviewModel"); // the reviews collection
const Event = require("../models/eventModel"); // to check the event of a review
// GET /api/reviews/event/:eventId (public): the reviews of one approved event and the average rating
const getReviewsByEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId); // the event id comes from the url
    if (!event || event.status !== "approved") {
      // same rule as getEventById
      return res.status(404).json({ message: "Event not found" });
    }
    const reviews = await Review.find({ event: event._id })
      .populate("member", "name") // the name of who wrote it, not only the id
      .sort({ createdAt: -1 }); // the newest first
    let total = 0; // the sum of all the ratings
    reviews.forEach((r) => {
      // add each rating to the total
      total = total + r.rating;
    });
    const average =
      reviews.length > 0 ? Number((total / reviews.length).toFixed(1)) : 0; // 1 number after the dot, 0 if no review yet
    res.status(200).json({ count: reviews.length, average, reviews });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid event id" });
    }
    res.status(500).json({ message: err.message });
  }
};
// POST /api/reviews (logged in and not suspended): I review an event I joined
const createReview = async (req, res) => {
  try {
    const { event, rating, comment } = req.body; // event = the id of the event
    if (!event) {
      return res.status(400).json({ message: "Event is required" });
    }
    const found = await Event.findById(event);
    if (!found || found.status !== "approved") {
      // only a public event can be reviewed
      return res.status(404).json({ message: "Event not found" });
    }
    if (found.date > new Date()) {
      // the event did not happen yet, so nobody can say how it was
      return res
        .status(400)
        .json({ message: "You can review an event only after it is over" });
    }
    const ids = found.participants.map((p) => p.toString()); // same trick as joinEvent
    if (!ids.includes(req.user._id.toString())) {
      // only the people who joined can give a rating
      return res
        .status(403)
        .json({ message: "You can only review an event you joined" });
    }
    const already = await Review.findOne({ member: req.user._id, event }); // one review per member and per event
    if (already) {
      return res
        .status(409)
        .json({ message: "You already reviewed this event" }); // 409 = conflict
    }
    const review = await Review.create({
      member: req.user._id,
      event,
      rating,
      comment,
    }); // member comes from the token, never from the body
    res.status(201).json(review);
  } catch (err) {
    if (err.name === "ValidationError") {
      // rating not between 1 and 5, comment too long...
      return res.status(400).json({ message: err.message });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid event id" });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/reviews/:id (logged in and not suspended): I change my own review
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    if (review.member.toString() !== req.user._id.toString()) {
      // only the writer, an admin can't change my words (toString like in S4)
      return res
        .status(403)
        .json({ message: "You can only edit your own review" });
    }
    const { rating, comment } = req.body; // the event and the member never change
    review.rating = rating || review.rating; // the new value, or keep the old one (like updateArticle in S4)
    review.comment = comment || review.comment;
    await review.save(); // min 1 and max 5 are checked again
    res.status(200).json(review);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid review id" });
    }
    res.status(500).json({ message: err.message });
  }
};
// DELETE /api/reviews/:id (logged in and not suspended): the writer, or an admin to remove a bad review
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    const isOwner = review.member.toString() === req.user._id.toString(); // I wrote this review
    const isAdmin = req.user.role !== "MEMBER"; // ADMIN or SUPER_ADMIN
    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "You can only delete your own review" });
    }
    await Review.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Review deleted" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid review id" });
    }
    res.status(500).json({ message: err.message });
  }
};
module.exports = {
  getReviewsByEvent,
  createReview,
  updateReview,
  deleteReview,
}; // the 4 functions for the routes
