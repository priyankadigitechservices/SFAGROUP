const { CustomError } = require("./customError")


class BadRequestError extends CustomError{
  constructor(msg,statusCode){
        super(msg,statusCode)
  }
}

module.exports = {BadRequestError}