const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Car = require('../models/Car');

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error_msg', 'Please login to continue');
    return res.redirect('/auth/login');
  }
  next();
};

// Create booking
router.post('/', requireAuth, [
  body('carId').notEmpty().withMessage('Car ID is required'),
  body('startDate').isDate().withMessage('Start date is required'),
  body('endDate').isDate().withMessage('End date is required'),
  body('pickupLocation').notEmpty().withMessage('Pickup location is required'),
  body('dropoffLocation').notEmpty().withMessage('Dropoff location is required'),
  body('driverLicense').notEmpty().withMessage('Driver license is required'),
  body('contactPhone').notEmpty().withMessage('Contact phone is required'),
  body('rentalType').isIn(['daily', 'weekly', 'monthly']).withMessage('Valid rental type is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error_msg', 'Please fill all required fields');
      return res.redirect(`/cars/${req.body.carId}/book`);
    }

    const { carId, startDate, endDate, pickupLocation, dropoffLocation, additionalServices, driverLicense, contactPhone, rentalType } = req.body;

    // Check if car exists and is available
    const car = await Car.findById(carId);
    if (!car || !car.isAvailable) {
      req.flash('error_msg', 'Car is not available');
      return res.redirect('/cars');
    }

    // Check if dates are valid
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    
    if (start < today) {
      req.flash('error_msg', 'Start date cannot be in the past');
      return res.redirect(`/cars/${carId}/book`);
    }
    
    if (end <= start) {
      req.flash('error_msg', 'End date must be after start date');
      return res.redirect(`/cars/${carId}/book`);
    }

    // Check for conflicting bookings
    const conflictingBooking = await Booking.findOne({
      car: carId,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } }
      ]
    });

    if (conflictingBooking) {
      req.flash('error_msg', 'Car is not available for the selected dates');
      return res.redirect(`/cars/${carId}/book`);
    }

    // Parse additional services
    let services = [];
    if (additionalServices) {
      services = Array.isArray(additionalServices) ? additionalServices : [additionalServices];
      services = services.map(service => {
        const [name, price] = service.split(':');
        return { name, price: parseFloat(price) || 0 };
      }).filter(s => s.name && s.price >= 0);
    }

    // Calculate pricing based on rental type
    let discountMultiplier = 1;
    if (rentalType === 'weekly') {
      discountMultiplier = 0.9; // 10% discount
    } else if (rentalType === 'monthly') {
      discountMultiplier = 0.8; // 20% discount
    }

    // Create booking
    const booking = new Booking({
      user: req.session.user.id,
      car: carId,
      startDate: start,
      endDate: end,
      pickupLocation,
      dropoffLocation,
      pricePerDay: parseFloat((car.pricePerDay * discountMultiplier).toFixed(2)),
      additionalServices: services,
      driverLicense,
      contactPhone,
      rentalType,
      notes: req.body.notes || ''
    });

    await booking.save();

    req.flash('success_msg', 'Booking created successfully! Please proceed with payment.');
    res.redirect(`/bookings/${booking._id}`);

  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error creating booking');
    res.redirect('/cars');
  }
});

// Get user bookings
router.get('/', requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.session.user.id })
      .populate('car')
      .sort({ createdAt: -1 });

    res.render('bookings/index', {
      title: 'My Bookings',
      bookings
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading bookings');
    res.redirect('/');
  }
});

// Get single booking
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.session.user.id
    }).populate('car').populate('user');

    if (!booking) {
      req.flash('error_msg', 'Booking not found');
      return res.redirect('/bookings');
    }

    res.render('bookings/show', {
      title: 'Booking Details',
      booking
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading booking details');
    res.redirect('/bookings');
  }
});

// Confirm booking
router.post('/:id/confirm', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.session.user.id
    });

    if (!booking) {
      req.flash('error_msg', 'Booking not found');
      return res.redirect('/bookings');
    }

    if (booking.status !== 'pending') {
      req.flash('error_msg', 'Booking cannot be confirmed');
      return res.redirect(`/bookings/${booking._id}`);
    }

    // Update booking status to confirmed
    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.paymentDate = new Date();
    await booking.save();

    req.flash('success_msg', 'Booking confirmed successfully!');
    res.redirect(`/bookings/${booking._id}`);

  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error confirming booking');
    res.redirect('/bookings');
  }
});

// Cancel booking
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.session.user.id
    });

    if (!booking) {
      req.flash('error_msg', 'Booking not found');
      return res.redirect('/bookings');
    }

    if (booking.status === 'active' || booking.status === 'completed') {
      req.flash('error_msg', 'Cannot cancel this booking');
      return res.redirect('/bookings');
    }

    booking.status = 'cancelled';
    booking.cancellationReason = req.body.reason || 'Cancelled by customer';
    await booking.save();

    req.flash('success_msg', 'Booking cancelled successfully');
    res.redirect('/bookings');

  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error cancelling booking');
    res.redirect('/bookings');
  }
});

module.exports = router;