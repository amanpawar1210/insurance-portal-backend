const Joi = require('joi');
const phone = /^[+]?[\d\s\-(). ]{7,20}$/;
const TYPES  = ['Travel Insurance','Health Insurance','Motor Insurance','Home Insurance','Life Insurance','Business Insurance'];
const FREQS  = ['Monthly','Quarterly','Semi-Annual','Annual'];
const STATS  = ['Draft','Sent','Accepted','Rejected','Expired','Converted'];
const base = {
  holderName:       Joi.string().min(2).max(100),
  email:            Joi.string().email({ tlds:{allow:false} }),
  phone:            Joi.string().pattern(phone),
  dob:              Joi.date().max('now'),
  gender:           Joi.string().valid('Male','Female','Other'),
  occupation:       Joi.string().max(100),
  policyType:       Joi.string().valid(...TYPES),
  coverageAmount:   Joi.number().min(0),
  estimatedPremium: Joi.number().min(0),
  paymentFrequency: Joi.string().valid(...FREQS),
  startDate:        Joi.date(),
  endDate:          Joi.date(),
  expiryDate:       Joi.date(),
  status:           Joi.string().valid(...STATS),
  notes:            Joi.string().max(2000)
};
const createQuoteSchema = Joi.object({ ...base,
  holderName:       base.holderName.required(),
  email:            base.email.required(),
  phone:            base.phone.required(),
  dob:              base.dob.required(),
  gender:           base.gender.required(),
  policyType:       base.policyType.required(),
  coverageAmount:   base.coverageAmount.required(),
  estimatedPremium: base.estimatedPremium.required(),
  startDate:        base.startDate.required(),
  endDate:          base.endDate.greater(Joi.ref('startDate')).required()
});
const updateQuoteSchema = Joi.object(base).min(1);
const updateStatusSchema = Joi.object({
  status: Joi.string().valid(...STATS).required(),
  note:   Joi.string().max(500)
});
module.exports = { createQuoteSchema, updateQuoteSchema, updateStatusSchema };
