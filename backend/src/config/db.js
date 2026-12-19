const mongoose = require('mongoose');

// connect to the database on Atlas
async function connectDB(uri) {
  // stop if the link is not in .env
  if (!uri) {
    throw new Error('MongoDB URI is missing from environment variables (.env)');
  }
  await mongoose.connect(uri, {
    autoIndex: true // so unique fields like email really stay unique
  });
  console.log('MongoDB Atlas connection established successfully!');
}

module.exports = connectDB;