// memberController.js: what the admins and the super admin do on the members
// why a new file: authController is only for register, login and me, here it is the management of the club
const bcrypt = require('bcryptjs'); // to check the password before the transfer
const Member = require('../models/memberModel'); // the members collection
const MemberCard = require('../models/memberCardModel'); // to delete the card with the member (1:1)
const Event = require('../models/eventModel'); // to check the events of a member before deleting him
const Review = require('../models/reviewModel'); // to check his reviews before deleting him
const { isHigher } = require('../utils/roleHelper'); // my helper to compare 2 roles
// GET /api/members (ADMIN and SUPER_ADMIN): the list of all the members
const getMembers = async (req, res) => {
  try {
    const members = await Member.find()
      .select('-password')
      .sort({ createdAt: 1 }); // all, no password, oldest first
    res.status(200).json(members); // 200 = ok, send the list
  } catch (err) {
    res.status(500).json({ message: err.message }); // problem with the server or the db
  }
};
// GET /api/members/:id (ADMIN and SUPER_ADMIN): one member with his role history
const getMemberById = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id)
      .select('-password') // the id comes from the url
      .populate('roleHistory.changedBy', 'name email'); // populate: shows the name and email of who did each change
    if (!member) {
      // valid id but nobody has it
      return res.status(404).json({ message: 'Member not found' });
    }
    res.status(200).json(member);
  } catch (err) {
    if (err.name === 'CastError') {
      // the id in the url is not valid for mongo
      return res.status(400).json({ message: 'Invalid member id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/members/:id/role (only SUPER_ADMIN): promote MEMBER to ADMIN or demote ADMIN to MEMBER
const changeRole = async (req, res) => {
  try {
    const { role } = req.body; // the new role sent in the body
    if (role !== 'MEMBER' && role !== 'ADMIN') {
      // SUPER_ADMIN is given only by the transfer, not here
      return res.status(400).json({ message: 'Role must be MEMBER or ADMIN' });
    }
    const member = await Member.findById(req.params.id); // the member we want to change
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (member._id.toString() === req.user._id.toString()) {
      // toString to compare 2 ids, like in S4
      return res
        .status(403)
        .json({ message: 'You cannot change your own role' }); // nobody changes his own role
    }
    if (!isHigher(req.user.role, member.role)) {
      // the other member must be lower than me
      return res
        .status(403)
        .json({
          message:
            'You cannot change the role of someone at your level or above',
        });
    }
    if (member.role === role) {
      // nothing to change
      return res
        .status(400)
        .json({ message: 'Member already has the role ' + role });
    }
    member.roleHistory.push({
      oldRole: member.role,
      newRole: role,
      changedBy: req.user._id,
    }); // keep a trace of the change
    member.role = role; // the new role
    await member.save(); // save() also checks the rules of the model (enum)
    res.status(200).json({
      message: member.name + ' is now ' + role, // answer without the password
      member: {
        _id: member._id,
        name: member.name,
        email: member.email,
        role: member.role,
        roleHistory: member.roleHistory,
      },
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid member id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/members/:id/transfer (only SUPER_ADMIN): give my role to an ADMIN, I become ADMIN
const transferSuperAdmin = async (req, res) => {
  try {
    const { password } = req.body; // the super admin types his password again to confirm
    if (!password) {
      return res
        .status(400)
        .json({ message: 'Password is required to transfer the role' });
    }
    const me = await Member.findById(req.user._id); // load me again, because req.user has no password (protect removed it)
    const isMatch = await bcrypt.compare(password, me.password); // compare with the hash, like in login
    if (!isMatch) {
      // not really me
      return res.status(401).json({ message: 'Wrong password' });
    }
    const newSuper = await Member.findById(req.params.id); // the one who gets the role
    if (!newSuper) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (newSuper._id.toString() === me._id.toString()) {
      // same id = it is me
      return res
        .status(400)
        .json({ message: 'You are already the super admin' });
    }
    if (newSuper.role !== 'ADMIN') {
      // only to an admin
      return res
        .status(400)
        .json({ message: 'The new super admin must be an ADMIN' });
    }
    if (newSuper.isSuspended) {
      // not to a suspended one
      return res.status(400).json({ message: 'This admin is suspended' });
    }
    newSuper.roleHistory.push({
      oldRole: 'ADMIN',
      newRole: 'SUPER_ADMIN',
      changedBy: me._id,
    }); // trace in his history
    newSuper.role = 'SUPER_ADMIN';
    await newSuper.save(); // 2 saves (no transaction, not in the course): first the new one goes up
    me.roleHistory.push({
      oldRole: 'SUPER_ADMIN',
      newRole: 'ADMIN',
      changedBy: me._id,
    }); // trace in my history
    me.role = 'ADMIN';
    await me.save(); // then I go down, so there is never 0 super admin
    res
      .status(200)
      .json({
        message: newSuper.name + ' is now the super admin, you are now ADMIN',
      });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid member id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/members/:id/suspend (ADMIN and SUPER_ADMIN): suspend a member for some days, with a reason
const suspendMember = async (req, res) => {
  try {
    const { days, reason } = req.body; // how many days and why
    if (days === undefined || !reason) {
      // days not sent at all (not !days, because 0 must go to the next check)
      return res.status(400).json({ message: 'Days and reason are required' });
    }
    if (!Number.isInteger(days) || days < 1) {
      // ex: 0, -2 or 1.5 are refused
      return res
        .status(400)
        .json({ message: 'Days must be a whole number of at least 1' });
    }
    const member = await Member.findById(req.params.id); // the member to suspend
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (member._id.toString() === req.user._id.toString()) {
      // same id = it is me
      return res.status(403).json({ message: 'You cannot suspend yourself' });
    }
    if (!isHigher(req.user.role, member.role)) {
      // admin: only members, super admin: members and admins
      return res
        .status(403)
        .json({ message: 'You cannot suspend someone at your level or above' });
    }
    if (member.isSuspended && member.suspendedUntil > new Date()) {
      // still an active suspension
      return res.status(400).json({ message: 'Member is already suspended' });
    }
    member.isSuspended = true;
    member.suspendedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000); // now + the days in milliseconds
    member.suspensionReason = reason;
    await member.save();
    res.status(200).json({
      message:
        member.name +
        ' is suspended until ' +
        member.suspendedUntil.toDateString(), // answer without the password
      member: {
        _id: member._id,
        name: member.name,
        role: member.role,
        isSuspended: member.isSuspended,
        suspendedUntil: member.suspendedUntil,
        suspensionReason: member.suspensionReason,
      },
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid member id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/members/:id/unsuspend (ADMIN and SUPER_ADMIN): end a suspension before its date
const unsuspendMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id); // the suspended member
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (!isHigher(req.user.role, member.role)) {
      // same rule as for the suspension
      return res
        .status(403)
        .json({
          message: 'You cannot unsuspend someone at your level or above',
        });
    }
    if (!member.isSuspended) {
      // nothing to do
      return res.status(400).json({ message: 'Member is not suspended' });
    }
    member.isSuspended = false; // back to normal
    member.suspendedUntil = null;
    member.suspensionReason = null;
    await member.save();
    res
      .status(200)
      .json({ message: member.name + ' is not suspended anymore' });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid member id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// DELETE /api/members/:id (ADMIN and SUPER_ADMIN): delete a member who has no activity in the club
const deleteMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id); // the member to delete
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (member._id.toString() === req.user._id.toString()) {
      // same id = it is me
      return res.status(403).json({ message: 'You cannot delete yourself' });
    }
    if (!isHigher(req.user.role, member.role)) {
      // same rule as for the suspension
      return res
        .status(403)
        .json({ message: 'You cannot delete someone at your level or above' });
    }
    const createdEvent = await Event.findOne({ createdBy: member._id }); // integrity guard, like in S3: one event is enough
    if (createdEvent) {
      return res
        .status(400)
        .json({ message: 'Impossible to delete a member who created events' });
    }
    const joinedEvent = await Event.findOne({ participants: member._id }); // mongo looks inside the participants array
    if (joinedEvent) {
      return res
        .status(400)
        .json({ message: 'Impossible to delete a member who joined events' });
    }
    const review = await Review.findOne({ member: member._id }); // his reviews would stay without a writer
    if (review) {
      return res
        .status(400)
        .json({ message: 'Impossible to delete a member who wrote reviews' });
    }
    const card = await MemberCard.findOne({ member: member._id }); // his card (1:1)
    if (card) {
      await MemberCard.findByIdAndDelete(card._id); // a card can't exist without its member
    }
    await Member.findByIdAndDelete(member._id); // like in the S3 CRUD
    res
      .status(200)
      .json({ message: member.name + ' is deleted', id: member._id }); // like deleteArticle, send back the id
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid member id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// GET /api/members/club (logged in): all the cards of the club for every member, without the email and the phone
const getClubMembers = async (req, res) => {
  try {
    const cards = await MemberCard.find()
      .select('-phone') // the phone stays private, like .select('-password') in getMembers
      .populate('member', 'name role') // only the name and the role of each member, no email
      .sort({ joinDate: 1 }); // the first members first
    res.status(200).json(cards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
module.exports = {
  getMembers,
  getMemberById,
  changeRole,
  transferSuperAdmin,
  suspendMember,
  unsuspendMember,
  deleteMember,
  getClubMembers,
}; // the 8 functions for the routes