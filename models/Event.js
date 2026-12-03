const mongoose = require('mongoose');

// Dates are stored as text (YYYY-MM-DD) so they are easy to compare
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  sport: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  venue: { type: String, required: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
  deadline: { type: String, required: true },         // last day to register
  participants: [{
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member' },
    attendance: { type: String, enum: ['Pending', 'Present', 'Absent'], default: 'Pending' }
  }]
});

module.exports = mongoose.model('Event', eventSchema);
