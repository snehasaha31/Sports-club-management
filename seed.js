// Run with: npm run seed   (clears the database and adds demo data)
require('dotenv').config();
const mongoose = require('mongoose');
const Member = require('./models/Member');
const Event = require('./models/Event');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');

// day(0) = today, day(3) = in 3 days, day(-2) = 2 days ago  (as YYYY-MM-DD)
const day = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([Member.deleteMany(), Event.deleteMany(), Booking.deleteMany(), Payment.deleteMany()]);

  const rahul = await Member.create({ memberId: 'M-001', name: 'Rahul Sen', age: 24, phone: '9830011111', address: 'Salt Lake, Kolkata', sport: 'Cricket', plan: 'Premium' });
  const ananya = await Member.create({ memberId: 'M-002', name: 'Ananya Das', age: 21, phone: '9830022222', address: 'Dum Dum, Kolkata', sport: 'Badminton', plan: 'Standard' });
  const arjun = await Member.create({ memberId: 'M-003', name: 'Arjun Mukherjee', age: 28, phone: '9830033333', address: 'Behala, Kolkata', sport: 'Football', plan: 'Basic' });
  // Expired membership - to demonstrate the "not eligible" error
  const expired = new Date(); expired.setDate(expired.getDate() - 30);
  await Member.create({ memberId: 'M-004', name: 'Ishita Banerjee', age: 17, phone: '9830044444', address: 'Howrah', sport: 'Swimming', plan: 'Basic', expiryDate: expired });

  await Event.create([
    { title: 'Inter-Club Cricket Tournament', sport: 'Cricket', date: day(10), time: '09:00', venue: 'Main Ground', capacity: 20, deadline: day(7), participants: [{ member: rahul._id }] },
    { title: 'Badminton Coaching Camp', sport: 'Badminton', date: day(3), time: '06:30', venue: 'Indoor Hall', capacity: 10, deadline: day(2), participants: [{ member: ananya._id }] },
    // Full event (capacity 1) - to demonstrate the "activity is full" error
    { title: 'Tennis Beginner Clinic', sport: 'Tennis', date: day(5), time: '16:00', venue: 'Tennis Court', capacity: 1, deadline: day(4), participants: [{ member: arjun._id }] },
    // Past event with pending attendance - to demonstrate attendance
    { title: 'Football Practice Session', sport: 'Football', date: day(-2), time: '17:00', venue: 'Football Practice Ground', capacity: 15, deadline: day(-4), participants: [{ member: arjun._id }, { member: rahul._id }] }
  ]);

  await Booking.create({ bookingId: 'B-001', member: ananya._id, facility: 'Badminton Court 1', type: 'Sports Court', date: day(1), startTime: '18:00', endTime: '19:00' });

  await Payment.create({ receiptNo: 'R-001', member: rahul._id, amount: 3500, date: day(-1), method: 'UPI' });
  rahul.amountPaid = 3500; await rahul.save();
  await Payment.create({ receiptNo: 'R-002', member: ananya._id, amount: 1000, date: day(-1), method: 'Cash' });
  ananya.amountPaid = 1000; await ananya.save();

  console.log('Seeded: 4 members (M-004 is expired), 4 events, 1 booking, 2 payments.');
  await mongoose.disconnect();
})();
