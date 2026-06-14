const s=require('../services/admin.service');
const getUsers=async(req,res,next)=>{ try{ const r=await s.getAllUsers(req.query); res.json({ success:true,data:r }); }catch(e){next(e);} };
const getUser=async(req,res,next)=>{ try{ const u=await s.getUserDetail(req.params.id); res.json({ success:true,data:{ user:u } }); }catch(e){next(e);} };
const createUser=async(req,res,next)=>{ try{ const r=await s.createUser(req.body); res.status(201).json({ success:true,message:'User created.',data:r }); }catch(e){next(e);} };
const deleteUser=async(req,res,next)=>{ try{ await s.deleteUser(req.params.id,req.user._id); res.json({ success:true,message:'User deactivated.' }); }catch(e){next(e);} };
const updateRole=async(req,res,next)=>{ try{ const u=await s.updateUserRole(req.params.id,req.body.role,req.user._id); res.json({ success:true,data:{ user:u } }); }catch(e){next(e);} };
const getStats=async(req,res,next)=>{ try{ const st=await s.getSystemStats(); res.json({ success:true,data:{ stats:st } }); }catch(e){next(e);} };
module.exports={ getUsers,getUser,createUser,deleteUser,updateRole,getStats };
