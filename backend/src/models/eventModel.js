// eventModel.js: the shape of an event in the database
// why: the event is the main business entity of the club, members propose it and join it (N:N)
const mongoose = require('mongoose'); // import mongoose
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
    location: { type: String, trim: true }, // where, it can stay empty
    image: { type: String, trim: true }, // link of a picture for the card of the event
    capacity: {
      type: Number, // max number of participants
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'] // at least 1 place
    },
    status: { // a member proposes (pending), then an admin approves or rejects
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
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }] // N:N = an array of member ids, like tags in S3
  },
  { timestamps: true } // createdAt and updatedAt
);
module.exports = mongoose.model('Event', eventSchema); // create the model 'Event' (collection events) and export it