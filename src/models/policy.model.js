const mongoose = require('mongoose');
const TYPES = ['Travel Insurance','Health Insurance','Motor Insurance','Home Insurance','Life Insurance','Business Insurance'];
const STATUSES = ['Active','Pending','Expired','Cancelled'];
const FREQS = ['Monthly','Quarterly','Semi-Annual','Annual'];
const GENDERS = ['Male','Female','Other'];
const RELS = ['Spouse','Child','Parent','Sibling','Other'];

const stageEntry = {
  status: String, note: String,
  changedBy: { type:mongoose.Schema.Types.ObjectId, ref:'User' },
  changedAt:  { type:Date, default:Date.now }
};

const policySchema = new mongoose.Schema({
  policyNumber:  { type:String, unique:true, index:true },
  holderName:    { type:String, required:true, trim:true, minlength:2, maxlength:100 },
  email:         { type:String, required:true, lowercase:true, trim:true, match:[/^\S+@\S+\.\S+$/,'Invalid email'] },
  phone:         { type:String, required:true, trim:true },
  dob:           { type:Date, required:true },
  gender:        { type:String, enum:GENDERS },
  occupation:    { type:String, trim:true },
  annualIncome:  { type:Number, min:0 },
  address: {
    street: String, city: String, state: String, pinCode: String
  },
  policyType:       { type:String, required:true, enum:{ values:TYPES, message:'{VALUE} invalid' } },
  coverageAmount:   { type:Number, min:0 },
  premiumAmount:    { type:Number, required:true, min:0 },
  paymentFrequency: { type:String, enum:FREQS, default:'Annual' },
  startDate:        { type:Date, required:true },
  endDate:          { type:Date, required:true },
  status:           { type:String, enum:{ values:STATUSES, message:'{VALUE} invalid' }, default:'Pending' },
  nomineeName:         { type:String, trim:true },
  nomineeRelationship: { type:String, enum:RELS },
  nomineePhone:        { type:String, trim:true },
  nomineeDob:          { type:Date },
  medicalHistory:  { type:String },
  agentNotes:      { type:String },
  internalNotes:   { type:String },
  proposalRef: { type:mongoose.Schema.Types.ObjectId, ref:'Proposal', default:null },
  quoteRef:    { type:mongoose.Schema.Types.ObjectId, ref:'Quote',    default:null },
  createdBy:   { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  stageHistory: [stageEntry]
},{ timestamps:true, toJSON:{ transform(_,r){ delete r.__v; return r; } } });

policySchema.pre('save',async function(next){
  if(!this.isNew) return next();
  const yr = new Date().getFullYear();
  const cnt = await mongoose.model('Policy').countDocuments();
  this.policyNumber = `POL-${yr}-${String(cnt+1).padStart(6,'0')}`;
  next();
});

policySchema.index({ status:1 }); policySchema.index({ policyType:1 });
policySchema.index({ createdBy:1, createdAt:-1 });
policySchema.index({ holderName:'text', email:'text', policyNumber:'text' });
module.exports = mongoose.model('Policy',policySchema);
