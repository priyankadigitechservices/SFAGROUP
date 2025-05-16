const { CustomError } = require("./customError")

class ValidationError extends CustomError{
  constructor(msg,statusCode){
        super(msg,statusCode)
  }
}

module.exports = {ValidationError}