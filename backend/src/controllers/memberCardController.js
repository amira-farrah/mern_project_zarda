// memberCardController.js: the member card of each member (1:1, made automatically at register)
// why: a member sees and completes his own card (phone, bio, photo), the admins see all the cards of the club
const MemberCard = require('../models/memberCardModel'); // the membercards collection
// GET /api/cards/me (logged in): my own card
const getMyCard = async (req, res) => {
  try {
    const card = await MemberCard.findOne({ member: req.user._id }) // the card that has my id (1:1)
      .populate('member', 'name email role'); // my info from the members collection
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }
    res.status(200).json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/cards/me (logged in and not suspended): I change my phone, my bio and my photo
const updateMyCard = async (req, res) => {
  try {
    const card = await MemberCard.findOne({ member: req.user._id }); // no id in the url, so I can only touch my own card
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }
    const { phone, bio, photo } = req.body; // cardNumber, member and joinDate never change
    card.phone = phone || card.phone; // the new value, or keep the old one (like updateArticle in S4)
    card.bio = bio || card.bio;
    card.photo = photo || card.photo; // the link of my photo
    await card.save(); // the 8 digits regex and the 200 letters are checked here
    res.status(200).json(card);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};
// GET /api/cards (ADMIN and SUPER_ADMIN): all the cards of the club
const getAllCards = async (req, res) => {
  try {
    const cards = await MemberCard.find()
      .populate('member', 'name email role') // who has each card
      .sort({ cardNumber: 1 }); // ZRD-2026-0001 first
    res.status(200).json(cards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
module.exports = { getMyCard, updateMyCard, getAllCards }; // the 3 functions for the routes