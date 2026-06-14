const s=require('../services/policy.service');
const getPolicies=async(req,res,next)=>{ try{ const r=await s.getPolicies(req.query,req.user._id); res.json({ success:true,data:r }); }catch(e){next(e);} };
const getPolicy=async(req,res,next)=>{ try{ const p=await s.getPolicyById(req.params.id,req.user._id); res.json({ success:true,data:{ policy:p } }); }catch(e){next(e);} };
const createPolicy=async(req,res,next)=>{ try{ const p=await s.createPolicy(req.body,req.user._id); res.status(201).json({ success:true,message:'Policy created.',data:{ policy:p } }); }catch(e){next(e);} };
const updatePolicy=async(req,res,next)=>{ try{ const p=await s.updatePolicy(req.params.id,req.body,req.user._id); res.json({ success:true,message:'Policy updated.',data:{ policy:p } }); }catch(e){next(e);} };
const updateStatus=async(req,res,next)=>{ try{ const p=await s.updatePolicyStatus(req.params.id,req.body.status,req.body.note,req.user._id); res.json({ success:true,message:'Status updated.',data:{ policy:p } }); }catch(e){next(e);} };
const deletePolicy=async(req,res,next)=>{ try{ await s.deletePolicy(req.params.id,req.user._id); res.json({ success:true,message:'Policy deleted.' }); }catch(e){next(e);} };
const getStats=async(req,res,next)=>{ try{ const st=await s.getStats(req.user._id); res.json({ success:true,data:{ stats:st } }); }catch(e){next(e);} };
module.exports={ getPolicies,getPolicy,createPolicy,updatePolicy,updateStatus,deletePolicy,getStats };
