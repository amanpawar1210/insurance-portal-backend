const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const genToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn:process.env.JWT_EXPIRES_IN||'7d' });
const fmt = u => ({ id:u._id, name:u.name, email:u.email, role:u.role });
const registerUser = async ({ name, email, password }) => {
  if(await User.findOne({ email })) { const e=new Error('Email already exists.'); e.statusCode=409; throw e; }
  const user = await User.create({ name, email, password });
  return { token:genToken(user._id), user:fmt(user) };
};
const loginUser = async (email,password) => {
  const user = await User.findOne({ email }).select('+password');
  if(!user||!(await user.comparePassword(password))) { const e=new Error('Invalid email or password.'); e.statusCode=401; throw e; }
  if(!user.isActive) { const e=new Error('Account deactivated.'); e.statusCode=403; throw e; }
  return { token:genToken(user._id), user:fmt(user) };
};
const getUserById = async id => {
  const u = await User.findById(id);
  if(!u){ const e=new Error('User not found.'); e.statusCode=404; throw e; }
  return u;
};
module.exports = { registerUser, loginUser, getUserById };
