// authMiddleware.js: the middlewares that run before the controllers
// protect = who are you (the token), authorize = are you allowed (the role)
const jwt = require('jsonwebtoken'); // to check the token
const Member = require('../models/memberModel'); // to find the member in the database
const protect = async (req, res, next) => { // a middleware has req, res and next
  let token; // the token will go here
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) { // header: Authorization: Bearer xxx
    try {
      token = req.headers.authorization.split(' ')[1]; // ['Bearer', 'xxx'], so [1] is the token
      const decoded = jwt.verify(token, process.env.JWT_SECRET); // checks the signature with my secret, gives back { id, role }
      req.user = await Member.findById(decoded.id).select('-password'); // from the db, so a role change counts right away
      if (!req.user) { // member deleted but the token still exists
        return res.status(401).json({ message: 'Not authorized, member not found' });
      }
      return next(); // all ok, go to the next function
    } catch (err) { // wrong signature or token expired
      return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
    }
  }
  return res.status(401).json({ message: 'Not authorized, no token provided' }); // no Bearer token in the header
};
// why authorize: in S4 we had adminOnly for 1 role, here I have 3 roles so I give the list of the allowed ones
const authorize = (...roles) => { // ...roles puts all the roles I give in one array, ex: ['ADMIN', 'SUPER_ADMIN']
  return (req, res, next) => { // it gives back the real middleware
    if (!roles.includes(req.user.role)) { // req.user comes from protect, so protect always runs before
      return res.status(403).json({ message: 'Access denied for role ' + req.user.role }); // 403 = we know you, but not allowed
    }
    next(); // my role is in the list, go to the controller
  };
};
module.exports = { protect, authorize }; // export both for the routes