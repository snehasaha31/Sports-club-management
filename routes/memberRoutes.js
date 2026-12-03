const express = require('express');
const router = express.Router();
const Member = require('../models/Member');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Event = require('../models/Event');

const SPORTS = ['Cricket', 'Football', 'Badminton', 'Tennis', 'Basketball', 'Swimming'];

// List members + search by name or member ID
router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  let filter = {};
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter = { $or: [{ name: regex }, { memberId: regex }, { phone: regex }] };
  }
  const members = await Member.find(filter).sort({ memberId: 1 });
  res.render('members/index', { title: 'Members', members, q });
});

// Registration form
router.get('/add', (req, res) => {
  res.render('members/add', { title: 'Register Member', sports: SPORTS, plans: Member.PLANS });
});

// Member Registration (SRS 3.2.2)
router.post('/', async (req, res) => {
  const { name, age, phone, address, sport, plan } = req.body;
  const back = (msg) => res.redirect('/members/add?error=' + encodeURIComponent(msg));

  if (!name || name.trim().length < 2) return back('Name must be at least 2 characters.');
  if (!(age >= 5 && age <= 100)) return back('Age must be between 5 and 100.');
  if (!/^\d{10}$/.test(phone || '')) return back('Contact number must be exactly 10 digits.');
  if (!address || !address.trim()) return back('Address is required.');
  if (!SPORTS.includes(sport) || !Member.PLANS[plan]) return back('Please select a sport and a membership type.');

  const count = await Member.countDocuments();
  const member = await Member.create({
    memberId: 'M-' + String(count + 1).padStart(3, '0'),
    name, age, phone, address, sport, plan
  });
  res.redirect(`/members/${member.memberId}?msg=` + encodeURIComponent('Registration successful! Your Member ID is ' + member.memberId));
});

// Membership Inquiry (SRS 3.2.4): membership type, start date, expiry date and status
router.get('/:memberId', async (req, res) => {
  const member = await Member.findOne({ memberId: req.params.memberId.toUpperCase() });
  if (!member) {
    return res.status(404).render('error', { title: 'Not found', message: 'Member record not found.' });
  }
  const bookings = await Booking.find({ member: member._id }).sort({ date: -1 });
  const payments = await Payment.find({ member: member._id }).sort({ date: -1 });
  const events = await Event.find({ 'participants.member': member._id }).sort({ date: -1 });
  res.render('members/details', { title: member.name, member, bookings, payments, events });
});

module.exports = router;
