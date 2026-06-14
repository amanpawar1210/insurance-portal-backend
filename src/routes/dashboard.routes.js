const r=require('express').Router();
const {protect}=require('../middlewares/auth.middleware');
const Policy=require('../models/policy.model');
const Quote=require('../models/quote.model');
const Proposal=require('../models/proposal.model');
r.use(protect);
r.get('/',async(req,res,next)=>{
  try {
    const uid=req.user._id;
    const [qStats,prStats,poStats,recentQ,recentPr,recentPo]=await Promise.all([
      Quote.aggregate([{ '$match':{ createdBy:uid } },{ '$group':{ _id:'$status',count:{ '$sum':1 } } }]),
      Proposal.aggregate([{ '$match':{ createdBy:uid } },{ '$group':{ _id:'$status',count:{ '$sum':1 } } }]),
      Policy.aggregate([{ '$match':{ createdBy:uid } },{ '$group':{ _id:'$status',count:{ '$sum':1 } } }]),
      Quote.find({ createdBy:uid }).sort({ createdAt:-1 }).limit(5).lean(),
      Proposal.find({ createdBy:uid }).sort({ createdAt:-1 }).limit(5).lean(),
      Policy.find({ createdBy:uid }).sort({ createdAt:-1 }).limit(5).lean()
    ]);
    const toMap=a=>a.reduce((o,{_id,count})=>({ ...o,[_id]:count }),{});
    const totalPremium=await Policy.aggregate([{ '$match':{ createdBy:uid,status:'Active' } },{ '$group':{ _id:null,t:{ '$sum':'$premiumAmount' } } }]);
    res.json({ success:true, data:{
      quotes:toMap(qStats), proposals:toMap(prStats), policies:toMap(poStats),
      premiumRevenue:totalPremium[0]?.t||0,
      recentQuotes:recentQ, recentProposals:recentPr, recentPolicies:recentPo
    }});
  }catch(e){next(e);}
});
module.exports=r;
