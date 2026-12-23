import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import taskRoutes from './routes/taskRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Load variables from backend/.env into process.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// --- Global Middleware ---
// Allow the React frontend (running on a different port) to call this API
app.use(
  cors({
    origin: [CLIENT_URL, "http://localhost:5173", "http://localhost:5174"],
  })
);

// Automatically parse incoming JSON request bodies (for POST / PUT requests)
app.use(express.json());

// --- Basic Routes ---
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the TaskFlow REST API',
  });
});

// Health-check endpoint to verify the server is alive
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
    message: 'TaskFlow backend server is running',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/ready', (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    status: isDatabaseConnected ? 'OK' : 'NOT_READY',
    message: isDatabaseConnected
      ? 'TaskFlow backend is ready'
      : 'Database connection is unavailable',
    timestamp: new Date().toISOString(),
  });
});

// TaskFlow REST API routes
app.use('/api/tasks', taskRoutes);

// --- Error Handling Middleware (must stay after all routes) ---
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB first, then start accepting HTTP requests
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`TaskFlow backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
}

startServer();
