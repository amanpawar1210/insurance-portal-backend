const Joi = require('joi');
const registerSchema = Joi.object({
  name:            Joi.string().min(2).max(50).required(),
  email:           Joi.string().email({ tlds:{allow:false} }).required(),
  password:        Joi.string().min(6).max(50).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({ 'any.only':'Passwords do not match' })
});
const loginSchema = Joi.object({
  email:    Joi.string().email({ tlds:{allow:false} }).required(),
  password: Joi.string().required()
});
module.exports = { registerSchema, loginSchema };
