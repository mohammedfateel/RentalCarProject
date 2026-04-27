const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Car = require('../models/Car');

// Middleware to check authentication
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error_msg', 'Please login to access this page');
    return res.redirect('/auth/login');
  }
  next();
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    req.flash('error_msg', 'Access denied. Admin privileges required.');
    return res.redirect('/');
  }
  next();
};

// Return car form
router.get('/return/:id', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('car')
      .populate('user');
    
    if (!booking) {
      req.flash('error_msg', 'Booking not found');
      return res.redirect('/bookings');
    }
    
    // Check if user owns this booking or is admin
    if (booking.user._id.toString() !== req.session.user.id && req.session.user.role !== 'admin') {
      req.flash('error_msg', 'Access denied');
      return res.redirect('/bookings');
    }
    
    if (booking.status === 'returned') {
      req.flash('error_msg', 'This car has already been returned');
      return res.redirect('/bookings');
    }
    
    res.render('returns/form', {
      title: 'Return Car',
      booking
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading return form');
    res.redirect('/bookings');
  }
});

// Process car return
router.post('/return/:id', requireAuth, async (req, res) => {
  try {
    const { mileage, fuelLevel, condition, damage, notes } = req.body;
    
    const booking = await Booking.findById(req.params.id)
      .populate('car')
      .populate('user');
    
    if (!booking) {
      req.flash('error_msg', 'Booking not found');
      return res.redirect('/bookings');
    }
    
    // Check if user owns this booking or is admin
    if (booking.user._id.toString() !== req.session.user.id && req.session.user.role !== 'admin') {
      req.flash('error_msg', 'Access denied');
      return res.redirect('/bookings');
    }
    
    if (booking.status === 'returned') {
      req.flash('error_msg', 'This car has already been returned');
      return res.redirect('/bookings');
    }
    
    // Calculate additional charges
    let additionalCharges = 0;
    let chargeReasons = [];
    
    // Late return fee (if returned after end date)
    const currentDate = new Date();
    const endDate = new Date(booking.endDate);
    if (currentDate > endDate) {
      const lateDays = Math.ceil((currentDate - endDate) / (1000 * 60 * 60 * 24));
      const lateFee = lateDays * (booking.car.pricePerDay * 1.5); // 1.5x daily rate for late return
      additionalCharges += lateFee;
      chargeReasons.push(`Late return (${lateDays} days): BHD ${lateFee.toFixed(2)}`);
    }
    
    // Damage charges
    if (damage && damage !== 'none') {
      let damageCharge = 0;
      switch (damage) {
        case 'minor':
          damageCharge = 50;
          break;
        case 'major':
          damageCharge = 200;
          break;
        case 'severe':
          damageCharge = 500;
          break;
      }
      additionalCharges += damageCharge;
      chargeReasons.push(`${damage} damage: BHD ${damageCharge.toFixed(2)}`);
    }
    
    // Low fuel charge
    if (fuelLevel && parseInt(fuelLevel) < 25) {
      const fuelCharge = 20;
      additionalCharges += fuelCharge;
      chargeReasons.push(`Fuel refill charge: BHD ${fuelCharge.toFixed(2)}`);
    }
    
    // Update booking with return information
    booking.status = 'returned';
    booking.returnDate = new Date();
    booking.returnInfo = {
      mileage: parseInt(mileage),
      fuelLevel: parseInt(fuelLevel),
      condition,
      damage,
      notes,
      additionalCharges,
      chargeReasons,
      returnedBy: req.session.user.id
    };
    booking.totalAmount += additionalCharges;
    
    await booking.save();
    
    // Make car available again
    await Car.findByIdAndUpdate(booking.car._id, {
      available: true,
      mileage: parseInt(mileage)
    });
    
    req.flash('success_msg', `Car returned successfully! ${additionalCharges > 0 ? `Additional charges: BHD ${additionalCharges.toFixed(2)}` : ''}`);
    res.redirect('/bookings');
    
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error processing car return');
    res.redirect(`/returns/return/${req.params.id}`);
  }
});

// Admin: View all returns
router.get('/all', requireAdmin, async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    let query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (startDate && endDate) {
      query.returnDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59')
      };
    }
    
    const returns = await Booking.find(query)
      .populate('car')
      .populate('user', 'firstName lastName email')
      .sort({ returnDate: -1 });
    
    res.render('returns/list', {
      title: 'Car Returns',
      returns,
      filters: req.query
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading returns');
    res.redirect('/admin');
  }
});

module.exports = router;