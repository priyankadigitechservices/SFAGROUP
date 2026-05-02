const Joi = require('joi');

const registerSchema = Joi.object({
  Name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required()
  .messages({
    "any.only": "Passwords do not match"
  }),

  role: Joi.alternatives()
  .try(Joi.string(), Joi.array().items(Joi.string()))
  .optional(),

  phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
  division: Joi.string().optional(),
  zone: Joi.string().optional(),
  hq: Joi.string().optional(),
  dob: Joi.date().required(),
  designation: Joi.string().optional(),
  hasAcceptedTnC: Joi.boolean().valid(true).required().messages({
    'any.only': 'You must accept the Terms & Conditions'
  }),
  department: Joi.string().optional(),
  subDepartment: Joi.string().optional(),
  serviceStatus: Joi.string().optional().allow('Working', 'Railway Sick', 'Private Sick', 'Absent'),
});

const loginSchema = Joi.object({
  sfaId: Joi.string().required(),
  password: Joi.string().required(),
  selectedRole: Joi.string().required(),
});

module.exports = {
  registerSchema,
  loginSchema,
};
