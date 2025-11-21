const { ValidationError } = require('../customErrors/validationError');

const validateRequest = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorMessage = error.details.map((detail) => detail.message).join(', ');
    return next(new ValidationError(errorMessage, 400));
  }
  next();
};

module.exports = validateRequest;
 