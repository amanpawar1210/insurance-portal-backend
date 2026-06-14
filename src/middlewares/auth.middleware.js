const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const protect = async (req,res,next) => {
  try {
    let token;
    if(req.headers.authorization?.startsWith('Bearer ')) token = req.headers.authorization.split(' ')[1];
    if(!token) return res.status(401).json({ success:false, message:'Access denied. Please log in.' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if(!user||!user.isActive) return res.status(401).json({ success:false, message:'User not found or inactive.' });
    req.user = user;
    next();
  } catch(e) {
    if(e.name==='JsonWebTokenError') return res.status(401).json({ success:false, message:'Invalid token.' });
    if(e.name==='TokenExpiredError') return res.status(401).json({ success:false, message:'Token expired. Log in again.' });
    next(e);
  }
};
module.exports = { protect };
