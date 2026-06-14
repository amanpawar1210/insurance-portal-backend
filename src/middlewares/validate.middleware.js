const validate = s => (req,res,next) => {
  const { error, value } = s.validate(req.body,{ abortEarly:false, stripUnknown:true, convert:true });
  if(error) return res.status(400).json({ success:false, message:error.details.map(d=>d.message).join(', ') });
  req.body = value; next();
};
module.exports = validate;
