const Proposal = require('../models/proposal.model');
const buildFilter = (q,uid) => {
  const f = { createdBy:uid };
  if(q.status) f.status=q.status;
  if(q.policyType) f.policyType=q.policyType;
  if(q.search?.trim()){ const rx=new RegExp(q.search.trim(),'i'); f['$or']=[{holderName:rx},{email:rx},{proposalNumber:rx}]; }
  return f;
};
const getProposals = async (q,uid) => {
  const page=Math.max(1,parseInt(q.page)||1), limit=Math.min(50,Math.max(1,parseInt(q.limit)||10));
  const filter=buildFilter(q,uid), skip=(page-1)*limit, sort={ [q.sortBy||'createdAt']:q.sortOrder==='asc'?1:-1 };
  const [proposals,total]=await Promise.all([Proposal.find(filter).sort(sort).skip(skip).limit(limit).populate('quoteId','quoteNumber').lean(),Proposal.countDocuments(filter)]);
  return { proposals, pagination:{ total,page,limit,pages:Math.ceil(total/limit) } };
};
const getProposalById = async (id,uid) => {
  const p=await Proposal.findOne({ _id:id,createdBy:uid }).populate('quoteId','quoteNumber holderName').lean();
  if(!p){ const e=new Error('Proposal not found.'); e.statusCode=404; throw e; }
  return p;
};
const createProposal = async (data,uid) => {
  const p=await Proposal.create({ ...data, createdBy:uid, stageHistory:[{ status:'Draft', note:'Proposal created', changedBy:uid }] });
  return p.toJSON();
};
const updateProposal = async (id,data,uid) => {
  const p=await Proposal.findOneAndUpdate({ _id:id,createdBy:uid },{ '$set':data },{ new:true,runValidators:true }).lean();
  if(!p){ const e=new Error('Proposal not found.'); e.statusCode=404; throw e; }
  return p;
};
const reviewProposal = async (id,action,notes,rejectionReason,uid) => {
  let update;
  if(action==='submit')  update={ '$set':{ status:'Submitted' },   '$push':{ stageHistory:{ status:'Submitted',   note:'Proposal submitted for review', changedBy:uid } } };
  if(action==='review')  update={ '$set':{ status:'Under Review' },'$push':{ stageHistory:{ status:'Under Review', note:'Under review by underwriter',   changedBy:uid } } };
  if(action==='approve') update={ '$set':{ status:'Approved', reviewNotes:notes, reviewedBy:uid, reviewedAt:new Date() }, '$push':{ stageHistory:{ status:'Approved', note:notes||'Approved', changedBy:uid } } };
  if(action==='reject')  update={ '$set':{ status:'Rejected', rejectionReason, reviewedBy:uid, reviewedAt:new Date() }, '$push':{ stageHistory:{ status:'Rejected', note:rejectionReason||'Rejected', changedBy:uid } } };
  if(!update){ const e=new Error('Invalid action.'); e.statusCode=400; throw e; }
  const p=await Proposal.findOneAndUpdate({ _id:id,createdBy:uid },update,{ new:true }).lean();
  if(!p){ const e=new Error('Proposal not found.'); e.statusCode=404; throw e; }
  return p;
};
const convertToPolicy = async (id,uid) => {
  const Policy=require('../models/policy.model');
  const prop=await Proposal.findOne({ _id:id,createdBy:uid });
  if(!prop){ const e=new Error('Proposal not found.'); e.statusCode=404; throw e; }
  if(prop.status!=='Approved'){ const e=new Error('Only approved proposals can be converted.'); e.statusCode=400; throw e; }
  if(prop.convertedToPolicyId){ const e=new Error('Already converted to policy.'); e.statusCode=400; throw e; }
  const policy=await Policy.create({
    holderName:prop.holderName, email:prop.email, phone:prop.phone, dob:prop.dob,
    gender:prop.gender, occupation:prop.occupation, annualIncome:prop.annualIncome,
    address:prop.address, policyType:prop.policyType, coverageAmount:prop.coverageAmount,
    premiumAmount:prop.premiumAmount, paymentFrequency:prop.paymentFrequency,
    startDate:prop.startDate, endDate:prop.endDate, status:'Active',
    nomineeName:prop.nomineeName, nomineeRelationship:prop.nomineeRelationship,
    nomineePhone:prop.nomineePhone, nomineeDob:prop.nomineeDob,
    medicalHistory:prop.medicalHistory, agentNotes:prop.agentNotes,
    proposalRef:prop._id, quoteRef:prop.quoteId||null, createdBy:uid,
    stageHistory:[{ status:'Active', note:`Created from proposal ${prop.proposalNumber}`, changedBy:uid }]
  });
  await Proposal.findByIdAndUpdate(id,{
    status:'Converted to Policy', convertedToPolicyId:policy._id,
    '$push':{ stageHistory:{ status:'Converted to Policy', note:`Converted to ${policy.policyNumber}`, changedBy:uid } }
  });
  return { policy:policy.toJSON() };
};
const deleteProposal = async (id,uid) => {
  const p=await Proposal.findOneAndDelete({ _id:id,createdBy:uid });
  if(!p){ const e=new Error('Proposal not found.'); e.statusCode=404; throw e; }
  return p;
};
const getStats = async uid => {
  const statuses=['Draft','Submitted','Under Review','Approved','Rejected','Converted to Policy'];
  const results=await Promise.all(statuses.map(s=>Proposal.countDocuments({ createdBy:uid,status:s })));
  return statuses.reduce((acc,s,i)=>({ ...acc,[s.toLowerCase().replace(/ /g,'_')]:results[i] }),{ total:results.reduce((a,b)=>a+b,0) });
};
module.exports = { getProposals,getProposalById,createProposal,updateProposal,reviewProposal,convertToPolicy,deleteProposal,getStats };
