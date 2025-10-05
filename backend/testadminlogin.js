// testAdminLogin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const Admin = require('./models/admin');

mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('MongoDB connected');

    // Replace with the credentials you want to test
    const usernameToTest = 'admin';
    const passwordToTest = 'password123'; // plain text

    const admin = await Admin.findOne({ username: usernameToTest });
    if (!admin) {
      console.log('Admin not found');
      mongoose.disconnect();
      return;
    }

    const isMatch = bcrypt.compareSync(passwordToTest, admin.password);
    if (isMatch) {
      console.log('✅ Login successful!');
    } else {
      console.log('❌ Invalid password');
    }

    mongoose.disconnect();
  })
  .catch(err => console.error(err));
