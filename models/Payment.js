const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  receiptNo: { type: String, unique: true },          // e.g. R-001
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  amount: { type: Number, required: true, min: 1 },
  date: { type: String, required: true },             // YYYY-MM-DD
  method: { type: String, required: true }
});

module.exports = mongoose.model('Payment', paymentSchema);
