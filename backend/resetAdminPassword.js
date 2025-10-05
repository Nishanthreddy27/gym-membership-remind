require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/admin');

mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('✅ MongoDB connected');

    const username = 'admin';
    const newPassword = 'password123';
    const hashedPassword = bcrypt.hashSync(newPassword, 10);

    let admin = await Admin.findOne({ username });

    if (!admin) {
      admin = new Admin({ username, password: hashedPassword });
      await admin.save();
      console.log('✅ Admin created with password:', newPassword);
    } else {
      admin.password = hashedPassword;
      await admin.save();
      console.log('✅ Admin password reset to:', newPassword);
    }

    mongoose.disconnect();
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));
