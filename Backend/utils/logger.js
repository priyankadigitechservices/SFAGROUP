const winston = require("winston");

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),
    new winston.transports.File({ filename: "combined.log" }),
  ],
});

// Console logging for development
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp(),
        winston.format.printf(({ level, message, timestamp, ...meta }) => {
          return `${timestamp} | ${level}: ${
            typeof message === "object"
              ? JSON.stringify(message, null, 2)
              : message
          } ${
            Object.keys(meta).length
              ? "\n" + JSON.stringify(meta, null, 2)
              : ""
          }`;
        })
      ),
    })
  );
}

module.exports = logger;
