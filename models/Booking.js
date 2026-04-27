const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  pickupLocation: {
    type: String,
    required: true
  },
  dropoffLocation: {
    type: String,
    required: true
  },
  totalDays: {
    type: Number,
    min: 1
  },
  pricePerDay: {
    type: Number,
    required: true
  },
  totalAmount: {
    type: Number
  },
  additionalServices: [{
    name: String,
    price: Number
  }],
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'returned'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'paypal', 'cash']
  },
  notes: {
    type: String,
    maxlength: 500
  },
  cancellationReason: {
    type: String
  },
  
  // Payment information
  paymentDate: Date,
  paymentReference: String,
  paymentNotes: String,
  
  // Return information
  returnDate: Date,
  returnInfo: {
    mileage: Number,
    fuelLevel: Number,
    condition: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor']
    },
    damage: {
      type: String,
      enum: ['none', 'minor', 'major', 'severe']
    },
    damageNotes: String,
    additionalCharges: {
      type: Number,
      default: 0
    },
    chargeReasons: [String],
    returnedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Additional fields for requirements
  driverLicense: {
    type: String,
    required: true
  },
  contactPhone: {
    type: String,
    required: true
  },
  rentalType: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'daily'
  }
}, {
  timestamps: true
});

// Calculate total days before saving
bookingSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('startDate') || this.isModified('endDate') || this.isModified('pricePerDay') || this.isModified('additionalServices')) {
    if (this.startDate && this.endDate) {
      const timeDifference = this.endDate - this.startDate;
      this.totalDays = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
      
      if (this.totalDays < 1) {
        return next(new Error('End date must be after start date'));
      }
      
      this.totalAmount = this.totalDays * this.pricePerDay;
      
      // Add additional services to total
      if (this.additionalServices && this.additionalServices.length > 0) {
        const servicesTotal = this.additionalServices.reduce((sum, service) => sum + (service.price || 0), 0);
        this.totalAmount += servicesTotal;
      }
      
      // Round to 2 decimal places
      this.totalAmount = Math.round(this.totalAmount * 100) / 100;
    }
  }
  next();
});

// Index for efficient queries
bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ car: 1, startDate: 1, endDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);