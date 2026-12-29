// seed.js: a small script I run myself with npm run seed, it is not a route of the api
// why: register always gives MEMBER, so no route can create the first super admin, this script does it once
const dotenv = require('dotenv'); // dotenv reads my .env file
dotenv.config(); // now process.env has my values (MONGODB_URI, SUPER_ADMIN_...)
const bcrypt = require('bcryptjs'); // to hash the password, same library as register
const mongoose = require('mongoose'); // only used here to close the connection at the end
const connectDB = require('./config/db'); // my function from S3 to connect to atlas
const Member = require('./models/memberModel'); // to create the super admin
const MemberCard = require('./models/memberCardModel'); // to give him a card like every member
const seed = async () => { // async because we wait for the database
  try {
    await connectDB(process.env.MONGODB_URI); // connect first, like in server.js
    const exists = await Member.findOne({ role: 'SUPER_ADMIN' }); // the club has only one super admin, so we look first
    if (exists) { // already there: we do nothing, so running the script 2 times is not a problem
      console.log('Super admin already exists: ' + exists.email);
    } else { // not there yet: we create him
      const salt = await bcrypt.genSalt(10); // random text added before hashing, 10 rounds like in register
      const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, salt); // the password from .env, hashed
      const superAdmin = await Member.create({ // here we give the role ourselves, register never can
        name: process.env.SUPER_ADMIN_NAME, // the values come from .env, nothing secret in the code
        email: process.env.SUPER_ADMIN_EMAIL,
        password: hashedPassword, // never saved in clear
        role: 'SUPER_ADMIN' // the only place where this role is given
      });
      const lastCard = await MemberCard.findOne().sort({ createdAt: -1 }); // the last card made, like in register
      const next = lastCard ? Number(lastCard.cardNumber.split('-')[2]) + 1 : 1; // its number + 1, or 1 if no card yet
      const cardNumber = 'ZRD-' + new Date().getFullYear() + '-' + String(next).padStart(4, '0'); // ex: ZRD-2026-0003
      await MemberCard.create({ member: superAdmin._id, cardNumber }); // his card, linked with his _id (1:1)
      console.log('Super admin created: ' + superAdmin.email); // message in the terminal
    }
  } catch (err) { // any problem (atlas, validation...) is shown here
    console.error('Seed error: ' + err.message);
  }
  await mongoose.connection.close(); // close the connection to atlas
  process.exit(); // stop the script, it is not a server so it must end
};
seed(); // run the function