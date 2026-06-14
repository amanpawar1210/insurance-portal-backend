require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/database');

const app = express();
connectDB();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN||'http://localhost:4200', credentials:true,
  methods:['GET','POST','PUT','PATCH','DELETE','OPTIONS'], allowedHeaders:['Content-Type','Authorization'] }));
app.use(rateLimit({ windowMs:15*60*1000, max:300, standardHeaders:true, legacyHeaders:false }));
app.use(morgan(process.env.NODE_ENV==='development'?'dev':'combined'));
app.use(express.json({ limit:'10mb' }));
app.use(express.urlencoded({ extended:true }));

app.use('/api/auth',      require('./routes/auth.routes'));
app.use('/api/policies',  require('./routes/policy.routes'));
app.use('/api/quotes',    require('./routes/quote.routes'));
app.use('/api/proposals', require('./routes/proposal.routes'));
app.use('/api/admin',     require('./routes/admin.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

app.get('/api/health',(req,res)=>res.json({ success:true, version:'2.0.0', ts:new Date().toISOString() }));
app.use('*',(req,res)=>res.status(404).json({ success:false, message:`${req.originalUrl} not found` }));
app.use(require('./middlewares/error.middleware'));

const PORT = process.env.PORT||3000;
const server = app.listen(PORT,()=>console.log(`\n🚀 InsureAdmin v2 on port ${PORT}\n`));
process.on('unhandledRejection',err=>{ console.error(err.message); server.close(()=>process.exit(1)); });
module.exports = app;
