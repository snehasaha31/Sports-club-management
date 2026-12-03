const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, unique: true },          // e.g. B-001
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  facility: { type: String, required: true },         // court / training area name
  type: { type: String, required: true },             // Sports Court or Training Area
  date: { type: String, required: true },             // YYYY-MM-DD
  startTime: { type: String, required: true },        // HH:MM
  endTime: { type: String, required: true },
  status: { type: String, enum: ['Confirmed', 'Cancelled'], default: 'Confirmed' }
});

module.exports = mongoose.model('Booking', bookingSchema);
