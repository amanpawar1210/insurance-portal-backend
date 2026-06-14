const mongoose = require('mongoose');
const TYPES    = ['Travel Insurance','Health Insurance','Motor Insurance','Home Insurance','Life Insurance','Business Insurance'];
const STATUSES = ['Draft','Sent','Accepted','Rejected','Expired','Converted'];
const FREQS    = ['Monthly','Quarterly','Semi-Annual','Annual'];
const GENDERS  = ['Male','Female','Other'];

const quoteSchema = new mongoose.Schema({
  quoteNumber:   { type:String, unique:true, index:true },
  holderName:    { type:String, required:true, trim:true, minlength:2, maxlength:100 },
  email:         { type:String, required:true, lowercase:true, trim:true, match:[/^\S+@\S+\.\S+$/,'Invalid email'] },
  phone:         { type:String, required:true, trim:true },
  dob:           { type:Date, required:true },
  gender:        { type:String, enum:GENDERS, required:true },
  occupation:    { type:String, trim:true },
  policyType:    { type:String, required:true, enum:{ values:TYPES, message:'{VALUE} invalid' } },
  coverageAmount:    { type:Number, required:true, min:0 },
  estimatedPremium:  { type:Number, required:true, min:0 },
  paymentFrequency:  { type:String, enum:FREQS, default:'Annual' },
  startDate:     { type:Date, required:true },
  endDate:       { type:Date, required:true },
  expiryDate:    { type:Date },
  status:        { type:String, enum:{ values:STATUSES, message:'{VALUE} invalid' }, default:'Draft' },
  notes:         { type:String, trim:true },
  createdBy:     { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  convertedToProposalId: { type:mongoose.Schema.Types.ObjectId, ref:'Proposal', default:null },
  stageHistory: [{
    status: String, note: String,
    changedBy: { type:mongoose.Schema.Types.ObjectId, ref:'User' },
    changedAt:  { type:Date, default:Date.now }
  }]
},{ timestamps:true, toJSON:{ transform(_,r){ delete r.__v; return r; } } });

quoteSchema.pre('save',async function(next){
  if(!this.isNew) return next();
  const yr = new Date().getFullYear();
  const cnt = await mongoose.model('Quote').countDocuments();
  this.quoteNumber = `QUO-${yr}-${String(cnt+1).padStart(6,'0')}`;
  if(!this.expiryDate){ const d=new Date(); d.setDate(d.getDate()+30); this.expiryDate=d; }
  next();
});

quoteSchema.index({ status:1 }); quoteSchema.index({ createdBy:1, createdAt:-1 });
quoteSchema.index({ holderName:'text', email:'text', quoteNumber:'text' });
module.exports = mongoose.model('Quote',quoteSchema);
