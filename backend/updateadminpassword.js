const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const Admin = require('./models/admin');

mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('MongoDB connected');

    const username = 'admin';
    const newPassword = 'password123'; // the password you want to use

    const hashedPassword = bcrypt.hashSync(newPassword, 10);

    let admin = await Admin.findOne({ username });

    if (!admin) {
      console.log('Admin not found, creating new one...');
      admin = new Admin({ username, password: hashedPassword });
      await admin.save();
      console.log('✅ Admin created with password:', newPassword);
    } else {
      admin.password = hashedPassword;
      await admin.save();
      console.log('✅ Password updated to:', newPassword);
    }

    mongoose.disconnect();
  })
  .catch(err => console.error(err));
