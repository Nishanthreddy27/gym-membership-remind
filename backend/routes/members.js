// backend/routes/members.js

const express = require('express');
const router = express.Router();
const Member = require('../models/member'); // Your Mongoose Member model

// GET all members
router.get('/', async (req, res) => {
  try {
    const members = await Member.find();
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add new member
router.post('/', async (req, res) => {
  const { name, phone, monthlyAmount, endDate } = req.body;
  if (!name || !phone || !monthlyAmount || !endDate) {
    return res.status(400).json({ message: 'All fields required' });
  }
  
  const newMember = new Member({
    name,
    phone,
    monthlyAmount,
    endDate: new Date(endDate),
  });

  try {
    const savedMember = await newMember.save();
    res.status(201).json(savedMember);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update member by id
router.put('/:id', async (req, res) => {
  try {
    const updated = await Member.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Member not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE member by id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Member.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Member not found' });
    res.json({ message: 'Member deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
