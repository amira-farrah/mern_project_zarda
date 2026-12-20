// import mongoose
const mongoose = require('mongoose');

// the event schema (the business entity of the club)
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required']
    },
    date: {
      type: Date, // day and hour of the event
      required: [true, 'Date is required']
    },
    location: { type: String, trim: true }, // where (optional)
    capacity: {
      type: Number, // max number of participants
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'] // at least 1 place
    },
    // a member proposes (pending), then an admin approves or rejects
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'rejected'], // the 3 possible states
        message: '{VALUE} is not a valid status'
      },
      default: 'pending' // a new event always waits for an admin
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId, // id of the member who proposed it
      ref: 'Member',
      required: [true, 'Creator is required']
    },
    // N:N = an array of member ids (one member can join many events)
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }],
    // members waiting when the event is full
    waitingList: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }]
  },
  { timestamps: true }
);

// create the model 'Event' (collection events) and export it
module.exports = mongoose.model('Event', eventSchema);