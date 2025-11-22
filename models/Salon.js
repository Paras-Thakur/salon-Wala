const mongoose = require('mongoose');

const SalonSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['men', 'women', 'unisex'], required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  hours: { type: String, required: true },
  address: { type: String, required: true },
  services: { type: [String], default: [] },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  images: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Salon', SalonSchema);


