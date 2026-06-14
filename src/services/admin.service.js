const User    = require('../models/user.model');
const Policy   = require('../models/policy.model');
const Quote    = require('../models/quote.model');
const Proposal = require('../models/proposal.model');
const jwt = require('jsonwebtoken');
const getAllUsers = async (q={}) => {
  const page=Math.max(1,parseInt(q.page)||1), limit=Math.min(50,Math.max(1,parseInt(q.limit)||20));
  const filter={};
  if(q.role) filter.role=q.role;
  if(q.search?.trim()){ const rx=new RegExp(q.search.trim(),'i'); filter['$or']=[{name:rx},{email:rx}]; }
  const skip=(page-1)*limit;
  const [users,total]=await Promise.all([
    User.find(filter).sort({ createdAt:-1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter)
  ]);
  return { users, pagination:{ total,page,limit,pages:Math.ceil(total/limit) } };
};
const getUserDetail = async id => {
  const user=await User.findById(id).lean();
  if(!user){ const e=new Error('User not found.'); e.statusCode=404; throw e; }
  const [policies,quotes,proposals]=await Promise.all([
    Policy.countDocuments({ createdBy:id }),
    Quote.countDocuments({ createdBy:id }),
    Proposal.countDocuments({ createdBy:id })
  ]);
  return { ...user, stats:{ policies,quotes,proposals } };
};
const createUser = async data => {
  const bcrypt=require('bcryptjs');
  if(await User.findOne({ email:data.email })){ const e=new Error('Email already exists.'); e.statusCode=409; throw e; }
  const user=await User.create({ name:data.name, email:data.email, password:data.password, role:data.role||'agent', phone:data.phone });
  const token=jwt.sign({ id:user._id }, process.env.JWT_SECRET, { expiresIn:process.env.JWT_EXPIRES_IN||'7d' });
  return { token, user:{ id:user._id,name:user.name,email:user.email,role:user.role } };
};
const deleteUser = async (id,adminId) => {
  if(String(id)===String(adminId)){ const e=new Error('Cannot delete your own account.'); e.statusCode=400; throw e; }
  const user=await User.findById(id);
  if(!user){ const e=new Error('User not found.'); e.statusCode=404; throw e; }
  await User.findByIdAndUpdate(id,{ isActive:false });
  return user;
};
const updateUserRole = async (id,role,adminId) => {
  if(String(id)===String(adminId)){ const e=new Error('Cannot change your own role.'); e.statusCode=400; throw e; }
  const u=await User.findByIdAndUpdate(id,{ role },{ new:true }).lean();
  if(!u){ const e=new Error('User not found.'); e.statusCode=404; throw e; }
  return u;
};
const getSystemStats = async () => {
  const [totalUsers,totalPolicies,totalQuotes,totalProposals,activeAdmins,activeAgents,activePolicies,totalPremium]=await Promise.all([
    User.countDocuments({ isActive:true }),
    Policy.countDocuments(),
    Quote.countDocuments(),
    Proposal.countDocuments(),
    User.countDocuments({ role:'admin',isActive:true }),
    User.countDocuments({ role:'agent',isActive:true }),
    Policy.countDocuments({ status:'Active' }),
    Policy.aggregate([{ '$match':{ status:'Active' } },{ '$group':{ _id:null, total:{ '$sum':'$premiumAmount' } } }])
  ]);
  return { totalUsers,totalPolicies,totalQuotes,totalProposals,activeAdmins,activeAgents,activePolicies,
           totalPremiumRevenue:totalPremium[0]?.total||0 };
};
module.exports = { getAllUsers,getUserDetail,createUser,deleteUser,updateUserRole,getSystemStats };
