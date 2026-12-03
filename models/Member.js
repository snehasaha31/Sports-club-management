const mongoose = require('mongoose');

const PLANS = { Basic: 1000, Standard: 2000, Premium: 3500 }; // yearly fee (INR)

const memberSchema = new mongoose.Schema({
  memberId: { type: String, unique: true },          // e.g. M-001
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true, trim: true },
  sport: { type: String, required: true },
  plan: { type: String, enum: Object.keys(PLANS), required: true },
  startDate: { type: Date, default: Date.now },
  expiryDate: {                                       // default: one year from today
    type: Date,
    default: () => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d; }
  },
  amountPaid: { type: Number, default: 0 }
});

// Calculated fields (not stored in the database)
memberSchema.virtual('status').get(function () {
  return this.expiryDate < new Date() ? 'Expired' : 'Active';
});
memberSchema.virtual('fee').get(function () {
  return PLANS[this.plan];
});
memberSchema.virtual('paymentStatus').get(function () {
  if (this.amountPaid >= this.fee) return 'Paid';
  return this.amountPaid > 0 ? 'Partial' : 'Pending';
});

const Member = mongoose.model('Member', memberSchema);
Member.PLANS = PLANS;
module.exports = Member;
