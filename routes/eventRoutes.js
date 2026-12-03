const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Member = require('../models/Member');

const SPORTS = ['Cricket', 'Football', 'Badminton', 'Tennis', 'Basketball', 'Swimming'];

// List events + create form
router.get('/', async (req, res) => {
  const events = await Event.find().sort({ date: 1 });
  res.render('events/index', { title: 'Events & Activities', events, sports: SPORTS });
});

// Create event
router.post('/', async (req, res) => {
  const { title, sport, date, time, venue, capacity, deadline } = req.body;
  const back = (msg) => res.redirect('/events?error=' + encodeURIComponent(msg));

  if (!title || !title.trim() || !venue || !venue.trim()) return back('Title and venue are required.');
  if (!SPORTS.includes(sport)) return back('Please select a sport.');
  if (!date || date < res.locals.today) return back('Event date cannot be in the past.');
  if (!time) return back('Start time is required.');
  if (!(capacity >= 1)) return back('Capacity must be at least 1.');
  if (!deadline || deadline > date) return back('Registration deadline must be on or before the event date.');

  await Event.create({ title, sport, date, time, venue, capacity, deadline });
  res.redirect('/events?msg=' + encodeURIComponent('Event created successfully.'));
});

// Event details: registration form + attendance sheet
router.get('/:id', async (req, res) => {
  const event = await Event.findById(req.params.id).populate('participants.member');
  if (!event) return res.status(404).render('error', { title: 'Not found', message: 'Event not found.' });
  res.render('events/details', { title: event.title, event });
});

// Sports Activity Registration (SRS 3.2.5)
router.post('/:id/register', async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).render('error', { title: 'Not found', message: 'Event not found.' });

  const back = (msg, type = 'error') => res.redirect(`/events/${event._id}?${type}=` + encodeURIComponent(msg));
  const member = await Member.findOne({ memberId: (req.body.memberId || '').trim().toUpperCase() });

  if (!member) return back('Member record not found.');
  if (member.status === 'Expired') return back('Member is not eligible: membership has expired.');
  if (event.deadline < res.locals.today) return back('Registration deadline has passed.');
  if (event.participants.some((p) => p.member.equals(member._id))) return back('This member is already registered.');
  if (event.participants.length >= event.capacity) return back('Activity is full.');

  event.participants.push({ member: member._id });
  await event.save();
  back(`${member.name} (${member.memberId}) registered successfully.`, 'msg');
});

// Attendance (SRS 3.2.7)
router.post('/:id/attendance', async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).render('error', { title: 'Not found', message: 'Event not found.' });

  const marks = (req.body && req.body.attendance) || {};   // { participantId: 'Present' | 'Absent' }
  let saved = 0;
  for (const [id, value] of Object.entries(marks)) {
    const p = event.participants.id(id);
    if (p && p.attendance === 'Pending' && ['Present', 'Absent'].includes(value)) {
      p.attendance = value;
      saved++;
    }
  }
  if (saved === 0) {
    return res.redirect(`/events/${event._id}?error=` + encodeURIComponent('Nothing saved: attendance is already recorded or no status was selected.'));
  }
  await event.save();
  res.redirect(`/events/${event._id}?msg=` + encodeURIComponent(`Attendance saved for ${saved} member(s).`));
});

module.exports = router;
