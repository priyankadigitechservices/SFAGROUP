const { CustomError } = require("../customErrors/customError");
const logger = require("../utils/logger");

function error(err, req, res, next) {
  logger.error(err.message, { stack: err.stack });

  let error = { ...err };
  error.message = err.message;

  if (err instanceof CustomError) {
    return res.status(err.statusCode).json({
      errorName: err.name,
      message: err.message,
    });
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = `Resource not found. Invalid: ${err.path}`;
    return res.status(400).json({ errorName: 'CastError', message });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    return res.status(400).json({ errorName: 'DuplicateKeyError', message });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError' && err.errors) {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    return res.status(400).json({ errorName: 'ValidationError', message });
  }

  const statusCode = err.statusCode || 500;
  const message = (process.env.NODE_ENV === 'production' && statusCode === 500)
    ? 'Server Error'
    : err.message || 'Server Error';

  res.status(statusCode).json({
    errorName: err.name || 'Server Error',
    message: message,
  });
}

module.exports = { error };
