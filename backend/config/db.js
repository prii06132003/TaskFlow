import mongoose from 'mongoose';

/**
 * Connects the Express backend to MongoDB using Mongoose.
 * Reads the connection string from process.env.MONGO_URI so credentials stay out of source code.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri === 'your_mongodb_connection_string_here') {
    throw new Error(
      'MONGO_URI is missing. Copy backend/.env.example to backend/.env and paste your MongoDB connection string.'
    );
  }

  const connection = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
}
