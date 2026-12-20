// import mongoose
const mongoose = require('mongoose');

// a workshop always belongs to one event (1:N)
const workshopSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId, // id of the event
      ref: 'Event', // points to the Event model
      required: [true, 'Event is required'] // no workshop without an event
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    date: {
      type: Date,
      required: [true, 'Date is required']
    },
    capacity: {
      type: Number, // max places in the workshop (optional)
      min: [1, 'Capacity must be at least 1']
    }
  },
  { timestamps: true }
);

// create the model 'Workshop' (collection workshops) and export it
module.exports = mongoose.model('Workshop', workshopSchema);