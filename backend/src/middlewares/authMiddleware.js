// jsonwebtoken to check the token
const jwt = require('jsonwebtoken');
// the Member model to find the member in the database
const Member = require('../models/memberModel');

// middleware: checks the token before letting the request go to the controller
const protect = async (req, res, next) => {
  let token;
  // the token must be in the header like this: Authorization: Bearer xxx
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // split on the space: ['Bearer', 'xxx'], so [1] is the token
      token = req.headers.authorization.split(' ')[1];
      // checks the signature with my secret, gives back the payload { id, role }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // we take the member from the database (so a role change counts right away), without the password
      req.user = await Member.findById(decoded.id).select('-password');
      // the member was deleted but the token still exists
      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, member not found' });
      }
      // everything is ok, go to the next function (the controller)
      return next();
    } catch (err) {
      // wrong signature or token expired
      return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
    }
  }
  // no Bearer token in the header
  return res.status(401).json({ message: 'Not authorized, no token provided' });
};

// export to use it in the routes
module.exports = { protect };