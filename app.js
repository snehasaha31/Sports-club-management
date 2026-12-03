require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const Member = require('./models/Member');
const Event = require('./models/Event');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');

const app = express();

// ----- Database -----
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => { console.error('MongoDB connection failed:', err.message); process.exit(1); });

// ----- Settings -----
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));   // read form data
app.use(express.static(path.join(__dirname, 'public')));

// Values available in every view: messages (?msg= / ?error=), today's date, helpers
app.use((req, res, next) => {
  const d = new Date();
  res.locals.today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  res.locals.msg = req.query.msg || '';
  res.locals.error = req.query.error || '';
  res.locals.page = req.path;
  res.locals.fmt = (date) => (date ? new Date(date).toISOString().slice(0, 10) : '-');
  res.locals.money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  next();
});

// ----- Dashboard + Greeting (SRS 3.2.1) -----
app.get('/', async (req, res) => {
  const today = res.locals.today;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const [totalMembers, upcomingCount, todaysBookings, revenue, upcomingEvents] = await Promise.all([
    Member.countDocuments(),
    Event.countDocuments({ date: { $gte: today } }),
    Booking.countDocuments({ date: today, status: 'Confirmed' }),
    Payment.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    Event.find({ date: { $gte: today } }).sort({ date: 1 }).limit(5)
  ]);

  res.render('index', {
    title: 'Dashboard', greeting, totalMembers, upcomingCount, todaysBookings,
    revenue: revenue.length ? revenue[0].total : 0, upcomingEvents
  });
});

// ----- Modules -----
app.use('/members', require('./routes/memberRoutes'));
app.use('/events', require('./routes/eventRoutes'));
app.use('/bookings', require('./routes/bookingRoutes'));
app.use('/payments', require('./routes/paymentRoutes'));

// ----- Errors -----
app.use((req, res) => {
  res.status(404).render('error', { title: 'Not found', message: 'Page not found.' });
});
app.use((err, req, res, next) => {
  console.error(err);
  const notFound = err.name === 'CastError';
  res.status(notFound ? 404 : 500).render('error', {
    title: 'Error', message: notFound ? 'Record not found.' : 'Something went wrong: ' + err.message
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
