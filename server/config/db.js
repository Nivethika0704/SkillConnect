const mongoose = require('mongoose');

let dbConnected = false;

async function connectDB() {
  const uri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
  if (!uri) {
    console.log('[DB] No MONGO_URI configured. Starting in explicit Demo Mode (in-memory sample data).');
    dbConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    dbConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    console.warn(`[DB] MongoDB connection failed (${err.message}). Falling back to explicit Demo Mode.`);
    dbConnected = false;
    return false;
  }
}

function isDBConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDBConnected };

