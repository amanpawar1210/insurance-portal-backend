const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema({
  name:     { type:String, required:true, trim:true, minlength:2, maxlength:50 },
  email:    { type:String, required:true, unique:true, lowercase:true, trim:true,
              match:[/^\S+@\S+\.\S+$/,'Invalid email'] },
  password: { type:String, required:true, minlength:6, select:false },
  role:     { type:String, enum:['admin','agent','user'], default:'agent' },
  isActive: { type:Boolean, default:true },
  phone:    { type:String, trim:true },
  avatar:   { type:String }
},{ timestamps:true,
    toJSON:{ transform(_,r){ delete r.password; delete r.__v; return r; } } });
userSchema.pre('save',async function(next){
  if(!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, await bcrypt.genSalt(12));
  next();
});
userSchema.methods.comparePassword = function(c){ return bcrypt.compare(c,this.password); };
module.exports = mongoose.model('User',userSchema);
