// import mongoose
const mongoose = require('mongoose');

// a review = a member gives a rating to an event
const reviewSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId, // who wrote the review
      ref: 'Member',
      required: [true, 'Member is required']
    },
    event: {
      type: mongoose.Schema.Types.ObjectId, // which event is reviewed
      ref: 'Event',
      required: [true, 'Event is required']
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'], // lowest note
      max: [5, 'Rating must be between 1 and 5'] // highest note
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'] // optional, max 500 letters
    }
  },
  { timestamps: true }
);

// create the model 'Review' (collection reviews) and export it
module.exports = mongoose.model('Review', reviewSchema);