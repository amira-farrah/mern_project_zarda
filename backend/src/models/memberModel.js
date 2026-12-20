// import mongoose to create the schema and the model
const mongoose = require('mongoose');

// small schema for one line of the role history
const roleChangeSchema = new mongoose.Schema({
  oldRole: { type: String }, // the role before
  newRole: { type: String }, // the role after
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Member' }, // who did the change (id of a member)
  date: { type: Date, default: Date.now } // when, filled automatically
});

// the member schema = the shape of a member in the database
const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String, // text
      required: [true, 'Name is required'], // can't be empty, with my error message
      trim: true // removes spaces at the start and the end
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // two members can't have the same email
      lowercase: true, // saved in small letters
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'] // regex: something@something.something
    },
    // the hashed password (the length is checked in the controller, before hashing)
    password: {
      type: String,
      required: [true, 'Password is required']
    },
    role: {
      type: String,
      enum: {
        values: ['MEMBER', 'ADMIN', 'SUPER_ADMIN'], // the only roles allowed
        message: '{VALUE} is not a valid role' // error if another value is sent
      },
      default: 'MEMBER' // a new member is always MEMBER
    },
    isSuspended: { type: Boolean, default: false }, // true when an admin suspends the member
    suspendedUntil: { type: Date }, // end date of the suspension
    suspensionReason: { type: String, trim: true }, // why the member was suspended
    roleHistory: [roleChangeSchema] // list of all role changes, saved inside the member
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// create the model 'Member' (collection members) and export it
module.exports = mongoose.model('Member', memberSchema);