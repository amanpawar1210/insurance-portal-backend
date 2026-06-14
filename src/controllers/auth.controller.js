const s=require('../services/auth.service');
const register=async(req,res,next)=>{ try{ const r=await s.registerUser(req.body); res.status(201).json({ success:true,message:'Account created.',data:r }); }catch(e){next(e);} };
const login=async(req,res,next)=>{ try{ const r=await s.loginUser(req.body.email,req.body.password); res.json({ success:true,message:'Login successful.',data:r }); }catch(e){next(e);} };
const getMe=async(req,res,next)=>{ try{ const u=await s.getUserById(req.user._id); res.json({ success:true,data:{ user:u } }); }catch(e){next(e);} };
module.exports={ register,login,getMe };
