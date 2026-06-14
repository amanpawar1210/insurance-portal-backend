const mongoose = require('mongoose');
const connectDB = async () => {
  try {
    const c = await mongoose.connect(process.env.MONGODB_URI||'mongodb://localhost:27017/insurance_v2_db');
    console.log(`✅ MongoDB: ${c.connection.host}/${c.connection.name}`);
  } catch(e) { console.error('❌ MongoDB:', e.message); process.exit(1); }
};
module.exports = connectDB;
