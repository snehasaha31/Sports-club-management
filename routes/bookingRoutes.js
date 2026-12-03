const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Member = require('../models/Member');

// Available courts and training areas (kept in code to keep the project simple)
const FACILITIES = [
  { name: 'Badminton Court 1', type: 'Sports Court' },
  { name: 'Badminton Court 2', type: 'Sports Court' },
  { name: 'Tennis Court', type: 'Sports Court' },
  { name: 'Basketball Court', type: 'Sports Court' },
  { name: 'Cricket Practice Nets', type: 'Training Area' },
  { name: 'Football Practice Ground', type: 'Training Area' },
  { name: 'Swimming Training Lane', type: 'Training Area' }
];

// List bookings + booking form
router.get('/', async (req, res) => {
  const bookings = await Booking.find().sort({ date: -1, startTime: 1 }).populate('member');
  res.render('bookings/index', {
    title: 'Facility Bookings', bookings, facilities: FACILITIES, memberId: req.query.memberId || ''
  });
});

// Facility Booking - Sports Court / Training Area (SRS 3.2.4.1 and 3.2.4.2)
router.post('/', async (req, res) => {
  const { memberId, facility, date, startTime, endTime } = req.body;
  const back = (msg) => res.redirect('/bookings?error=' + encodeURIComponent(msg));
  const place = FACILITIES.find((f) => f.name === facility);

  if (!memberId || !place || !date || !startTime || !endTime) return back('Invalid booking details. Please fill every field.');
  if (date < res.locals.today) return back('Booking date cannot be in the past.');
  if (endTime <= startTime) return back('End time must be after the start time.');

  const member = await Member.findOne({ memberId: memberId.trim().toUpperCase() });
  if (!member) return back('Member record not found.');
  if (member.status === 'Expired') return back('Unauthorized request: membership has expired.');

  // Clash check: an existing booking overlaps if it starts before we end AND ends after we start
  const clash = await Booking.findOne({
    facility, date, status: 'Confirmed',
    startTime: { $lt: endTime }, endTime: { $gt: startTime }
  });
  if (clash) return back(`Booking conflict: ${facility} is already booked for that time slot.`);

  const count = await Booking.countDocuments();
  const booking = await Booking.create({
    bookingId: 'B-' + String(count + 1).padStart(3, '0'),
    member: member._id, facility, type: place.type, date, startTime, endTime
  });
  res.redirect('/bookings?msg=' + encodeURIComponent(`Booking confirmed! ID: ${booking.bookingId} | ${facility} | ${date} ${startTime}-${endTime}`));
});

// Cancel a booking
router.post('/:id/cancel', async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).render('error', { title: 'Not found', message: 'Booking not found.' });
  booking.status = 'Cancelled';
  await booking.save();
  res.redirect('/bookings?msg=' + encodeURIComponent(`Booking ${booking.bookingId} cancelled.`));
});

module.exports = router;
