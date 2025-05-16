const { CustomError } = require("./customError");

class ConflictError extends CustomError {
  constructor(msg, statusCode) {
    super(msg, statusCode);
  }
}

module.exports = {ConflictError};
