// roleHelper.js: a small helper for the hierarchy of the roles (same idea as utils/validators.js in S2)
// why: roles are text, I can't say 'ADMIN' > 'MEMBER', so I give each role a number and compare the numbers
const rank = { MEMBER: 1, ADMIN: 2, SUPER_ADMIN: 3 }; // an object: role = key, level = value, bigger number = higher
const isHigher = (myRole, targetRole) => { // takes my role and the role of the other member
  return rank[myRole] > rank[targetRole]; // ex: rank['ADMIN'] = 2 > rank['MEMBER'] = 1, so true
}; // same level gives false, so nobody acts on his own level
module.exports = { isHigher }; // used in memberController for the roles and the suspension