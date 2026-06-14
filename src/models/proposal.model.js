const mongoose = require('mongoose');
const TYPES    = ['Travel Insurance','Health Insurance','Motor Insurance','Home Insurance','Life Insurance','Business Insurance'];
const STATUSES = ['Draft','Submitted','Under Review','Approved','Rejected','Converted to Policy'];
const FREQS    = ['Monthly','Quarterly','Semi-Annual','Annual'];
const GENDERS  = ['Male','Female','Other'];
const RELS     = ['Spouse','Child','Parent','Sibling','Other'];

const proposalSchema = new mongoose.Schema({
  proposalNumber: { type:String, unique:true, index:true },
  quoteId:        { type:mongoose.Schema.Types.ObjectId, ref:'Quote', default:null },
  holderName:     { type:String, required:true, trim:true, minlength:2, maxlength:100 },
  email:          { type:String, required:true, lowercase:true, trim:true, match:[/^\S+@\S+\.\S+$/,'Invalid email'] },
  phone:          { type:String, required:true, trim:true },
  dob:            { type:Date, required:true },
  gender:         { type:String, enum:GENDERS, required:true },
  occupation:     { type:String, trim:true },
  annualIncome:   { type:Number, min:0 },
  address: { street:String, city:String, state:String, pinCode:String },
  policyType:       { type:String, required:true, enum:{ values:TYPES, message:'{VALUE} invalid' } },
  coverageAmount:   { type:Number, required:true, min:0 },
  premiumAmount:    { type:Number, required:true, min:0 },
  paymentFrequency: { type:String, enum:FREQS, default:'Annual' },
  startDate:        { type:Date, required:true },
  endDate:          { type:Date, required:true },
  nomineeName:         { type:String, trim:true },
  nomineeRelationship: { type:String, enum:RELS },
  nomineePhone:        { type:String, trim:true },
  nomineeDob:          { type:Date },
  medicalHistory:  { type:String },
  status:         { type:String, enum:{ values:STATUSES, message:'{VALUE} invalid' }, default:'Draft' },
  reviewNotes:    { type:String },
  rejectionReason:{ type:String },
  reviewedBy:     { type:mongoose.Schema.Types.ObjectId, ref:'User' },
  reviewedAt:     { type:Date },
  agentNotes:     { type:String },
  createdBy:      { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  convertedToPolicyId: { type:mongoose.Schema.Types.ObjectId, ref:'Policy', default:null },
  stageHistory: [{
    status:String, note:String,
    changedBy:{ type:mongoose.Schema.Types.ObjectId, ref:'User' },
    changedAt: { type:Date, default:Date.now }
  }]
},{ timestamps:true, toJSON:{ transform(_,r){ delete r.__v; return r; } } });

proposalSchema.pre('save',async function(next){
  if(!this.isNew) return next();
  const yr = new Date().getFullYear();
  const cnt = await mongoose.model('Proposal').countDocuments();
  this.proposalNumber = `PRO-${yr}-${String(cnt+1).padStart(6,'0')}`;
  next();
});

proposalSchema.index({ status:1 }); proposalSchema.index({ createdBy:1, createdAt:-1 });
proposalSchema.index({ holderName:'text', email:'text', proposalNumber:'text' });
module.exports = mongoose.model('Proposal',proposalSchema);
