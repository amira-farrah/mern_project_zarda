// import mongoose
const mongoose = require('mongoose');

// the member card = the profile of a member (1:1)
const memberCardSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId, // we save the id of the member
      ref: 'Member', // the id points to the Member model (for populate)
      required: [true, 'Member is required'],
      unique: true // 1:1 = one card only for one member
    },
    cardNumber: {
      type: String,
      required: [true, 'Card number is required'],
      unique: true // two cards can't have the same number
    },
    joinDate: { type: Date, default: Date.now }, // the day the member joined the club
    phone: {
      type: String,
      match: [/^\d{8}$/, '8-digit phone number required'] // regex: exactly 8 digits
    },
    bio: {
      type: String,
      maxlength: [200, 'Bio cannot exceed 200 characters'] // max 200 letters
    },
    photo: { type: String, trim: true } // link of his photo, empty if he has none
  },
  { timestamps: true } // createdAt and updatedAt
);

// create the model 'MemberCard' (collection membercards) and export it
module.exports = mongoose.model('MemberCard', memberCardSchema);