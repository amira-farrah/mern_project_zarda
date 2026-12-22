// memberController.js: what the admins and the super admin do on the members
// why a new file: authController is only for register, login and me, here it is the management of the club
const bcrypt = require('bcryptjs'); // to check the password before the transfer
const Member = require('../models/memberModel'); // the members collection
const { isHigher } = require('../utils/roleHelper'); // my helper to compare 2 roles
// GET /api/members (ADMIN and SUPER_ADMIN): the list of all the members
const getMembers = async (req, res) => {
  try {
    const members = await Member.find().select('-password').sort({ createdAt: 1 }); // all, no password, oldest first
    res.status(200).json(members); // 200 = ok, send the list
  } catch (err) {
    res.status(500).json({ message: err.message }); // problem with the server or the db
  }
};
// GET /api/members/:id (ADMIN and SUPER_ADMIN): one member with his role history
const getMemberById = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id).select('-password') // the id comes from the url
      .populate('roleHistory.changedBy', 'name email'); // populate: shows the name and email of who did each change
    if (!member) return res.status(404).json({ message: 'Member not found' }); // valid id but nobody has it
    res.status(200).json(member);
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid member id' }); // id not valid for mongo
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/members/:id/role (only SUPER_ADMIN): promote MEMBER to ADMIN or demote ADMIN to MEMBER
const changeRole = async (req, res) => {
  try {
    const { role } = req.body; // the new role sent in the body
    if (role !== 'MEMBER' && role !== 'ADMIN') { // SUPER_ADMIN is given only by the transfer, not here
      return res.status(400).json({ message: 'Role must be MEMBER or ADMIN' });
    }
    const member = await Member.findById(req.params.id); // the member we want to change
    if (!member) return res.status(404).json({ message: 'Member not found' });
    if (member._id.equals(req.user._id)) { // equals() because _id is an ObjectId, not a string
      return res.status(403).json({ message: 'You cannot change your own role' }); // nobody changes his own role
    }
    if (!isHigher(req.user.role, member.role)) { // the other member must be lower than me
      return res.status(403).json({ message: 'You cannot change the role of someone at your level or above' });
    }
    if (member.role === role) return res.status(400).json({ message: 'Member already has the role ' + role }); // nothing to change
    member.roleHistory.push({ oldRole: member.role, newRole: role, changedBy: req.user._id }); // keep a trace of the change
    member.role = role; // the new role
    await member.save(); // save() also checks the rules of the model (enum)
    res.status(200).json({ message: member.name + ' is now ' + role, // answer without the password
      member: { _id: member._id, name: member.name, email: member.email, role: member.role, roleHistory: member.roleHistory } });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid member id' });
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/members/:id/transfer (only SUPER_ADMIN): give my role to an ADMIN, I become ADMIN
const transferSuperAdmin = async (req, res) => {
  try {
    const { password } = req.body; // the super admin types his password again to confirm
    if (!password) return res.status(400).json({ message: 'Password is required to transfer the role' });
    const me = await Member.findById(req.user._id); // load me again, because req.user has no password (protect removed it)
    const isMatch = await bcrypt.compare(password, me.password); // compare with the hash, like in login
    if (!isMatch) return res.status(401).json({ message: 'Wrong password' }); // not really me
    const newSuper = await Member.findById(req.params.id); // the one who gets the role
    if (!newSuper) return res.status(404).json({ message: 'Member not found' });
    if (newSuper._id.equals(me._id)) return res.status(400).json({ message: 'You are already the super admin' });
    if (newSuper.role !== 'ADMIN') return res.status(400).json({ message: 'The new super admin must be an ADMIN' }); // only to an admin
    if (newSuper.isSuspended) return res.status(400).json({ message: 'This admin is suspended' }); // not to a suspended one
    newSuper.roleHistory.push({ oldRole: 'ADMIN', newRole: 'SUPER_ADMIN', changedBy: me._id }); // trace in his history
    newSuper.role = 'SUPER_ADMIN';
    await newSuper.save(); // 2 saves (no transaction, not in the course): first the new one goes up
    me.roleHistory.push({ oldRole: 'SUPER_ADMIN', newRole: 'ADMIN', changedBy: me._id }); // trace in my history
    me.role = 'ADMIN';
    await me.save(); // then I go down, so there is never 0 super admin
    res.status(200).json({ message: newSuper.name + ' is now the super admin, you are now ADMIN' });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid member id' });
    res.status(500).json({ message: err.message });
  }
};
module.exports = { getMembers, getMemberById, changeRole, transferSuperAdmin }; // the 4 functions for the routes