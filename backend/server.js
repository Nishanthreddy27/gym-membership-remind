require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');
const cron = require('node-cron');
const cors = require('cors');

const Member = require('./models/member');
const Admin = require('./models/admin');

const app = express();
app.use(cors());
app.use(express.json());

// ======================
// MongoDB Connection
// ======================
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ======================
// WhatsApp Reminder Config
// ======================
const WAPI_URL = `https://graph.facebook.com/v17.0/${process.env.PHONE_NUMBER_ID}/messages`;
const WAPI_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

async function sendWhatsAppReminder(phone, templateName) {
  try {
    const response = await fetch(WAPI_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${WAPI_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: { name: templateName, language: { code: 'en_US' } },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`WhatsApp API error: ${JSON.stringify(errorData)}`);
    }

    console.log(`✅ WhatsApp sent to ${phone} (${templateName})`);
  } catch (err) {
    console.error(`❌ Failed to send WhatsApp to ${phone}:`, err.message);
  }
}

// ======================
// Middleware
// ======================
const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// ======================
// Routes
// ======================

// Admin login
// Admin login with debug
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log('🔹 Login attempt:', username);

    const admin = await Admin.findOne({ username });

    if (!admin) {
      console.log('❌ Admin not found');
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    console.log('🔹 Found admin in DB:', admin);

    const isMatch = bcrypt.compareSync(password, admin.password);

    console.log('🔹 Password match:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    console.log('✅ Login successful, token generated');

    res.json({ token });
  } catch (err) {
    console.error('❌ Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Members CRUD
app.post('/api/members', requireAuth, async (req, res) => {
  try {
    const member = new Member(req.body);
    await member.save();
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/members', requireAuth, async (req, res) => {
  try {
    const members = await Member.find({});
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve members' });
  }
});

app.put('/api/members/:id', requireAuth, async (req, res) => {
  try {
    const updated = await Member.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Member not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/members/:id', requireAuth, async (req, res) => {
  try {
    const deleted = await Member.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Member not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Deletion failed' });
  }
});

// Send manual reminder
app.post('/api/reminders/:id', requireAuth, async (req, res) => {
  try {
    const { templateName } = req.body;
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ error: 'Member not found' });

    await sendWhatsAppReminder(member.phone, templateName);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================
// Scheduled Reminders
// ======================
cron.schedule('0 8 * * *', async () => {
  console.log('⏰ Running daily reminders...');
  try {
    const today = new Date();
    const members = await Member.find({});

    for (const member of members) {
      const daysToExpiry = Math.ceil((member.endDate - today) / (1000 * 60 * 60 * 24));
      let templateName = '';
      if (daysToExpiry === 3) templateName = 'reminder_3days';
      else if (daysToExpiry === 1) templateName = 'reminder_1day';
      else if (daysToExpiry === 0) templateName = 'reminder_expiry';

      if (templateName) {
        await sendWhatsAppReminder(member.phone, templateName);
      }
    }
  } catch (err) {
    console.error('❌ Scheduled reminder job failed:', err.message);
  }
});

// ======================
// Start Server
// ======================
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
