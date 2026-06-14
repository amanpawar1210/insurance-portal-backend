const Policy = require('../models/policy.model');
const buildFilter = (q,uid) => {
  const f = { createdBy:uid };
  if(q.status) f.status=q.status;
  if(q.policyType) f.policyType=q.policyType;
  if(q.search?.trim()){ const rx=new RegExp(q.search.trim(),'i'); f['$or']=[{holderName:rx},{email:rx},{policyNumber:rx}]; }
  return f;
};
const getPolicies = async (q,uid) => {
  const page=Math.max(1,parseInt(q.page)||1), limit=Math.min(50,Math.max(1,parseInt(q.limit)||10));
  const filter=buildFilter(q,uid), skip=(page-1)*limit, sort={ [q.sortBy||'createdAt']:q.sortOrder==='asc'?1:-1 };
  const [policies,total]=await Promise.all([Policy.find(filter).sort(sort).skip(skip).limit(limit).lean(),Policy.countDocuments(filter)]);
  return { policies, pagination:{ total,page,limit,pages:Math.ceil(total/limit) } };
};
const getPolicyById = async (id,uid) => {
  const p=await Policy.findOne({ _id:id, createdBy:uid }).populate('proposalRef','proposalNumber').populate('quoteRef','quoteNumber').lean();
  if(!p){ const e=new Error('Policy not found.'); e.statusCode=404; throw e; }
  return p;
};
const createPolicy = async (data,uid) => {
  const p=await Policy.create({ ...data, createdBy:uid, stageHistory:[{ status:data.status||'Pending', note:'Policy created', changedBy:uid }] });
  return p.toJSON();
};
const updatePolicy = async (id,data,uid) => {
  const p=await Policy.findOneAndUpdate({ _id:id,createdBy:uid },{ '$set':data },{ new:true,runValidators:true }).lean();
  if(!p){ const e=new Error('Policy not found.'); e.statusCode=404; throw e; }
  return p;
};
const updatePolicyStatus = async (id,status,note,uid) => {
  const p=await Policy.findOneAndUpdate({ _id:id,createdBy:uid },
    { '$set':{ status }, '$push':{ stageHistory:{ status, note:note||`Status → ${status}`, changedBy:uid } } },
    { new:true }).lean();
  if(!p){ const e=new Error('Policy not found.'); e.statusCode=404; throw e; }
  return p;
};
const deletePolicy = async (id,uid) => {
  const p=await Policy.findOneAndDelete({ _id:id,createdBy:uid });
  if(!p){ const e=new Error('Policy not found.'); e.statusCode=404; throw e; }
  return p;
};
const getStats = async uid => {
  const [total,active,expired,pending,cancelled]=await Promise.all([
    Policy.countDocuments({ createdBy:uid }),
    Policy.countDocuments({ createdBy:uid,status:'Active' }),
    Policy.countDocuments({ createdBy:uid,status:'Expired' }),
    Policy.countDocuments({ createdBy:uid,status:'Pending' }),
    Policy.countDocuments({ createdBy:uid,status:'Cancelled' })
  ]);
  return { total,active,expired,pending,cancelled };
};
module.exports = { getPolicies,getPolicyById,createPolicy,updatePolicy,updatePolicyStatus,deletePolicy,getStats };
