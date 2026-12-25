import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return res.status(409).json({
      success: false,
      message: `Duplicate value for: ${field}`,
    });
  }
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validation failed', details });
  }
  if (err.name === 'ZodError') {
    const details = err.errors?.map((e) => `${e.path.join('.')}: ${e.message}`);
    return res.status(400).json({ success: false, message: 'Validation failed', details });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large (max 5MB)' });
  }

  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  if (env.NODE_ENV !== 'test') {
    console.error(`[${status}] ${message}`);
    if (status === 500) console.error(err.stack);
  }
  res.status(status).json({
    success: false,
    message,
    ...(err.details && { details: err.details }),
    ...(env.NODE_ENV === 'development' && status === 500 && { stack: err.stack }),
  });
};