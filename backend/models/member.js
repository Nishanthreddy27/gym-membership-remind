const mongoose = require('mongoose');
const memberSchema = new mongoose.Schema({
  name: String,
  phone: String,
  monthlyAmount: Number,
  endDate: Date,
});
module.exports = mongoose.model('Member', memberSchema);
