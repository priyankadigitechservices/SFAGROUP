const mongoose = require('mongoose');
require('dotenv').config();
const logger = require('../utils/logger'); // <-- Add logger

function db() {
  try {
    if (!process.env.DATABASE_URL) {
      logger.error("DATABASE_URL is missing from environment variables.");
      return;
    }

    mongoose
      .connect(process.env.DATABASE_URL)
      .then(() => {
        logger.info("Connected to MongoDB successfully.");
      })
      .catch((err) => {
        logger.error("Failed to connect to MongoDB", {
          message: err.message,
          stack: err.stack,
        });
      });
  } catch (err) {
    logger.error("Unexpected error in DB connection function", {
      message: err.message,
      stack: err.stack,
    });
  }
}

module.exports = db;
