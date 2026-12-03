const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Member = require('../models/Member');

const METHODS = ['Cash', 'UPI', 'Card', 'Bank Transfer'];

// List payments + payment form
router.get('/', async (req, res) => {
  const payments = await Payment.find().sort({ receiptNo: -1 }).populate('member');
  const total = payments.reduce((sum, p) => sum + p.amount, 0);
  res.render('payments/index', {
    title: 'Payments', payments, total, methods: METHODS, plans: Member.PLANS, memberId: req.query.memberId || ''
  });
});

// Payment Details (SRS 3.2.6): record a payment and update the member's payment status
router.post('/', async (req, res) => {
  const { memberId, amount, date, method } = req.body;
  const back = (msg) => res.redirect('/payments?error=' + encodeURIComponent(msg));

  if (!memberId || !(Number(amount) > 0) || !date || !METHODS.includes(method)) return back('Invalid payment details.');
  if (date > res.locals.today) return back('Payment date cannot be in the future.');

  const member = await Member.findOne({ memberId: memberId.trim().toUpperCase() });
  if (!member) return back('Member record not found.');

  const count = await Payment.countDocuments();
  const payment = await Payment.create({
    receiptNo: 'R-' + String(count + 1).padStart(3, '0'),
    member: member._id, amount: Number(amount), date, method
  });
  member.amountPaid += payment.amount;
  await member.save();

  res.redirect(`/payments/${payment.receiptNo}?msg=` + encodeURIComponent('Payment recorded successfully.'));
});

// Receipt
router.get('/:receiptNo', async (req, res) => {
  const payment = await Payment.findOne({ receiptNo: req.params.receiptNo.toUpperCase() }).populate('member');
  if (!payment) return res.status(404).render('error', { title: 'Not found', message: 'Receipt not found.' });
  res.render('payments/receipt', { title: 'Receipt ' + payment.receiptNo, payment });
});

module.exports = router;
