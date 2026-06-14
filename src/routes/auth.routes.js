const r=require('express').Router();
const c=require('../controllers/auth.controller');
const {protect}=require('../middlewares/auth.middleware');
const v=require('../middlewares/validate.middleware');
const {registerSchema,loginSchema}=require('../validators/auth.validator');
r.post('/register',v(registerSchema),c.register);
r.post('/login',v(loginSchema),c.login);
r.get('/me',protect,c.getMe);
module.exports=r;
