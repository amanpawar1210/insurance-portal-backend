const Joi = require('joi');
const phone = /^[+]?[\d\s\-(). ]{7,20}$/;
const TYPES = ['Travel Insurance','Health Insurance','Motor Insurance','Home Insurance','Life Insurance','Business Insurance'];
const FREQS = ['Monthly','Quarterly','Semi-Annual','Annual'];
const RELS  = ['Spouse','Child','Parent','Sibling','Other'];
const base = {
  holderName:    Joi.string().min(2).max(100),
  email:         Joi.string().email({ tlds:{allow:false} }),
  phone:         Joi.string().pattern(phone),
  dob:           Joi.date().max('now'),
  gender:        Joi.string().valid('Male','Female','Other'),
  occupation:    Joi.string().max(100),
  annualIncome:  Joi.number().min(0),
  address: Joi.object({ street:Joi.string(), city:Joi.string(), state:Joi.string(), pinCode:Joi.string() }),
  policyType:       Joi.string().valid(...TYPES),
  coverageAmount:   Joi.number().min(0),
  premiumAmount:    Joi.number().min(0),
  paymentFrequency: Joi.string().valid(...FREQS),
  startDate:        Joi.date(),
  endDate:          Joi.date(),
  status:           Joi.string().valid('Active','Pending','Expired','Cancelled'),
  nomineeName:         Joi.string().max(100),
  nomineeRelationship: Joi.string().valid(...RELS),
  nomineePhone:        Joi.string().pattern(phone),
  nomineeDob:          Joi.date(),
  medicalHistory:  Joi.string().max(2000),
  agentNotes:      Joi.string().max(2000),
  internalNotes:   Joi.string().max(2000)
};
const createPolicySchema = Joi.object({ ...base,
  holderName:   base.holderName.required(),
  email:        base.email.required(),
  phone:        base.phone.required(),
  dob:          base.dob.required(),
  policyType:   base.policyType.required(),
  premiumAmount:base.premiumAmount.required(),
  startDate:    base.startDate.required(),
  endDate:      base.endDate.greater(Joi.ref('startDate')).required()
});
const updatePolicySchema = Joi.object(base).min(1);
module.exports = { createPolicySchema, updatePolicySchema };
