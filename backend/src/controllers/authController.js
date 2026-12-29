// bcryptjs to hash and compare passwords
const bcrypt = require('bcryptjs');
// jsonwebtoken to create the token
const jwt = require('jsonwebtoken');
// the 2 models we need here
const Member = require('../models/memberModel');
const MemberCard = require('../models/memberCardModel');

// creates a token with the id and the role, signed with my secret, valid 1 day
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '1d'
  });
};

// POST /api/auth/register (Registration)
const registerMember = async (req, res) => {
  try {
    // take the data sent in the body
    const { name, email, password } = req.body;
    // the 3 fields are needed
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    // check here, because after hashing the password is always long
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }
    // emails are saved in lowercase, so we search in lowercase too
    const memberExists = await Member.findOne({ email: email.toLowerCase() });
    // email already used = conflict
    if (memberExists) {
      return res.status(409).json({ message: 'Email is already registered' });
    }
    // salt = random text added to the password before hashing (10 rounds)
    const salt = await bcrypt.genSalt(10);
    // the hashed password (we never save it in clear)
    const hashedPassword = await bcrypt.hash(password, salt);
    // no role here: register always gives MEMBER (the default in the model)
    const member = await Member.create({
      name,
      email,
      password: hashedPassword
    });
    // the last card made, its number + 1 is the next one (not countDocuments, it gives an old number after a delete)
    const lastCard = await MemberCard.findOne().sort({ createdAt: -1 });
    // ZRD-2026-0004 split by '-' gives ['ZRD', '2026', '0004'], so [2] is the number, 1 if there is no card yet
    const next = lastCard ? Number(lastCard.cardNumber.split('-')[2]) + 1 : 1;
    const cardNumber = 'ZRD-' + new Date().getFullYear() + '-' + String(next).padStart(4, '0');
    // create the card of the new member (1:1)
    await MemberCard.create({ member: member._id, cardNumber });
    // 201 = created, send the token and the member (without the password)
    res.status(201).json({
      token: generateToken(member._id, member.role),
      user: { _id: member._id, name: member.name, email: member.email, role: member.role }
    });
  } catch (err) {
    // a rule of the model is not respected (ex: bad email format)
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    // 11000 = duplicate key in mongo (email already used)
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email is already registered' });
    }
    // any other problem = server error
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login (Authentication)
const loginMember = async (req, res) => {
  try {
    // take email and password from the body
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    // find the member by email
    const member = await Member.findOne({ email: email.toLowerCase() });
    // same message for wrong email or wrong password (we don't say which one)
    if (!member) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    // compare the typed password with the hash saved in the database
    const isMatch = await bcrypt.compare(password, member.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    // 200 = ok, send a new token and the member
    res.status(200).json({
      token: generateToken(member._id, member.role),
      user: { _id: member._id, name: member.name, email: member.email, role: member.role }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me (Protected profile)
const getMe = async (req, res) => {
  try {
    // req.user was put by protect, we add the card of this member
    const card = await MemberCard.findOne({ member: req.user._id });
    res.status(200).json({ member: req.user, card });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/auth/update-password (Protected): I change my own password
const updatePassword = async (req, res) => {
  try {
    // the old one to prove it is me, the new one to save
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Old password and new password are required' });
    }
    // same rule as register, checked before hashing
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    if (newPassword === oldPassword) { // the same password is not a change
      return res.status(400).json({ message: 'New password must be different from the old one' });
    }
    // load me again with the password, because protect removed it from req.user
    const member = await Member.findById(req.user._id);
    // the old password must match the hash saved in the database
    const isMatch = await bcrypt.compare(oldPassword, member.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Old password is incorrect' });
    }
    // a new salt and a new hash, like in register
    const salt = await bcrypt.genSalt(10);
    member.password = await bcrypt.hash(newPassword, salt);
    await member.save();
    res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// export the 4 functions for the routes
module.exports = { registerMember, loginMember, getMe, updatePassword };