/**
 * Runs when a client requests a route that does not exist (e.g., GET /api/unknown).
 * Creates a 404 error and forwards it to the centralized errorHandler below.
 */
export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error);
}

/**
 * Centralized Express error-handling middleware.
 * Express recognizes this as an error handler because it takes 4 parameters: (err, req, res, next).
 */
export function errorHandler(err, req, res, next) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';

  // Invalid MongoDB ObjectId format (e.g., GET /api/tasks/not-an-id)
  if (err.name === 'CastError') {
    statusCode = 400;
    message =
      err.kind === 'ObjectId'
        ? 'Invalid task ID format'
        : `Invalid value for ${err.path || 'field'}`;
  }

  // Mongoose schema validation error (e.g., missing title or invalid priority)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((fieldError) => fieldError.message)
      .join('. ');
  }

  // Malformed JSON sent in request body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON format in request body';
  }

  if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (statusCode >= 500) {
    console.error('Unexpected server error:', err);
    message = 'Internal Server Error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Hide stack trace details outside development mode for security
    ...(process.env.NODE_ENV === 'development' && statusCode < 500 && { stack: err.stack }),
  });
}
