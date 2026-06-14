const Quote = require('../models/quote.model');
const buildFilter = (q,uid) => {
  const f = { createdBy:uid };
  if(q.status) f.status=q.status;
  if(q.policyType) f.policyType=q.policyType;
  if(q.search?.trim()){ const rx=new RegExp(q.search.trim(),'i'); f['$or']=[{holderName:rx},{email:rx},{quoteNumber:rx}]; }
  return f;
};
const getQuotes = async (q,uid) => {
  const page=Math.max(1,parseInt(q.page)||1), limit=Math.min(50,Math.max(1,parseInt(q.limit)||10));
  const filter=buildFilter(q,uid), skip=(page-1)*limit, sort={ [q.sortBy||'createdAt']:q.sortOrder==='asc'?1:-1 };
  const [quotes,total]=await Promise.all([Quote.find(filter).sort(sort).skip(skip).limit(limit).lean(),Quote.countDocuments(filter)]);
  return { quotes, pagination:{ total,page,limit,pages:Math.ceil(total/limit) } };
};
const getQuoteById = async (id,uid) => {
  const qt=await Quote.findOne({ _id:id,createdBy:uid }).populate('createdBy','name email').lean();
  if(!qt){ const e=new Error('Quote not found.'); e.statusCode=404; throw e; }
  return qt;
};
const createQuote = async (data,uid) => {
  const qt=await Quote.create({ ...data, createdBy:uid, stageHistory:[{ status:'Draft', note:'Quote created', changedBy:uid }] });
  return qt.toJSON();
};
const updateQuote = async (id,data,uid) => {
  const qt=await Quote.findOneAndUpdate({ _id:id,createdBy:uid },{ '$set':data },{ new:true,runValidators:true }).lean();
  if(!qt){ const e=new Error('Quote not found.'); e.statusCode=404; throw e; }
  return qt;
};
const updateQuoteStatus = async (id,status,note,uid) => {
  const qt=await Quote.findOneAndUpdate({ _id:id,createdBy:uid },
    { '$set':{ status }, '$push':{ stageHistory:{ status, note:note||`Status → ${status}`, changedBy:uid } } },
    { new:true }).lean();
  if(!qt){ const e=new Error('Quote not found.'); e.statusCode=404; throw e; }
  return qt;
};
const deleteQuote = async (id,uid) => {
  const qt=await Quote.findOneAndDelete({ _id:id,createdBy:uid });
  if(!qt){ const e=new Error('Quote not found.'); e.statusCode=404; throw e; }
  return qt;
};
const convertToProposal = async (id,uid) => {
  const Proposal=require('../models/proposal.model');
  const qt=await Quote.findOne({ _id:id,createdBy:uid });
  if(!qt){ const e=new Error('Quote not found.'); e.statusCode=404; throw e; }
  if(qt.status==='Converted'){ const e=new Error('Already converted to proposal.'); e.statusCode=400; throw e; }
  const prop=await Proposal.create({
    quoteId:qt._id, holderName:qt.holderName, email:qt.email, phone:qt.phone,
    dob:qt.dob, gender:qt.gender, occupation:qt.occupation, policyType:qt.policyType,
    coverageAmount:qt.coverageAmount, premiumAmount:qt.estimatedPremium,
    paymentFrequency:qt.paymentFrequency, startDate:qt.startDate, endDate:qt.endDate,
    agentNotes:qt.notes, createdBy:uid,
    stageHistory:[{ status:'Draft', note:`Created from quote ${qt.quoteNumber}`, changedBy:uid }]
  });
  await Quote.findByIdAndUpdate(id,{ status:'Converted', convertedToProposalId:prop._id,
    '$push':{ stageHistory:{ status:'Converted', note:`Converted to ${prop.proposalNumber}`, changedBy:uid } } });
  return { proposal:prop.toJSON() };
};
const getStats = async uid => {
  const statuses=['Draft','Sent','Accepted','Rejected','Expired','Converted'];
  const results=await Promise.all(statuses.map(s=>Quote.countDocuments({ createdBy:uid,status:s })));
  return statuses.reduce((acc,s,i)=>({ ...acc,[s.toLowerCase().replace(/ /g,'_')]:results[i] }),{ total:results.reduce((a,b)=>a+b,0) });
};
module.exports = { getQuotes,getQuoteById,createQuote,updateQuote,updateQuoteStatus,deleteQuote,convertToProposal,getStats };
