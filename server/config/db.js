const mongoose = require('mongoose');

const PLACEHOLDER_PATTERNS = [
  'username:password@cluster.mongodb.net',
  'your_',
  'changeme',
];

const isPlaceholderUri = (uri) => {
  if (!uri || !uri.trim()) return true;
  return PLACEHOLDER_PATTERNS.some((pattern) => uri.includes(pattern));
};

const connectWithUri = async (uri) => {
  const conn = await mongoose.connect(uri);
  return conn;
};

const startMemoryServer = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri('mycampus');
  const conn = await connectWithUri(uri);
  console.log('Using in-memory MongoDB (data resets when server stops)');
  return { conn, memoryServer };
};

const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI;

  if (!isPlaceholderUri(configuredUri)) {
    try {
      const conn = await connectWithUri(configuredUri);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.warn(`Configured MongoDB URI failed: ${error.message}`);
    }
  } else {
    console.warn('MongoDB URI is missing or still a placeholder — trying local fallback...');
  }

  const localUri = 'mongodb://127.0.0.1:27017/mycampus';
  try {
    const conn = await connectWithUri(localUri);
    console.log(`MongoDB connected (local): ${conn.connection.host}`);
    return conn;
  } catch {
    console.warn('Local MongoDB not available — starting in-memory database...');
  }

  const { conn } = await startMemoryServer();
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
