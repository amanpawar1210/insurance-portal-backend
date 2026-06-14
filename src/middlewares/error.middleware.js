const errorMiddleware = (err,req,res,next) => {
  let status = err.statusCode||500, msg = err.message||'Internal Server Error';
  if(process.env.NODE_ENV==='development') console.error('Error:',{ msg, status, stack:err.stack });
  if(err.code===11000){ status=409; const f=Object.keys(err.keyValue||{})[0]||'field'; msg=`${f} already exists.`; }
  if(err.name==='ValidationError'){ status=400; msg=Object.values(err.errors).map(e=>e.message).join(', '); }
  if(err.name==='CastError'){ status=400; msg=`Invalid ${err.path}.`; }
  res.status(status).json({ success:false, message:msg, ...(process.env.NODE_ENV==='development'&&{ stack:err.stack }) });
};
module.exports = errorMiddleware;
