const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const Booking = require('../models/Booking');

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error_msg', 'Please login to continue');
    return res.redirect('/auth/login');
  }
  next();
};

// Get all cars
router.get('/', async (req, res) => {
  try {
    const { category, priceRange, transmission, fuelType, seats } = req.query;
    let query = { isAvailable: true };
    
    // Category filter
    if (category && category !== '' && category !== 'all') {
      query.category = category;
    }
    
    // Transmission filter
    if (transmission && transmission !== '' && transmission !== 'all') {
      query.transmission = transmission;
    }
    
    // Fuel type filter
    if (fuelType && fuelType !== '' && fuelType !== 'all') {
      query.fuelType = fuelType;
    }
    
    // Seats filter
    if (seats && seats !== '' && seats !== 'all') {
      query.seats = parseInt(seats);
    }
    
    // Price range filter
    if (priceRange && priceRange !== '') {
      const ranges = {
        '0-50': { min: 0, max: 50 },
        '51-100': { min: 51, max: 100 },
        '101-200': { min: 101, max: 200 },
        '201+': { min: 201, max: 999999 }
      };
      
      const range = ranges[priceRange];
      if (range) {
        query.pricePerDay = { $gte: range.min, $lte: range.max };
      }
    }
    
    const cars = await Car.find(query).lean({ virtuals: true });
    res.render('cars/index', {
      title: 'Available Cars',
      cars: cars || [],
      filters: req.query
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading cars');
    res.redirect('/');
  }
});

// Get single car
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).lean({ virtuals: true });
    if (!car) {
      req.flash('error_msg', 'Car not found');
      return res.redirect('/cars');
    }

    res.render('cars/show', {
      title: car.displayName || `${car.year} ${car.make} ${car.model}`,
      car
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading car details');
    res.redirect('/cars');
  }
});

// Get unavailable dates for a car (API endpoint)
router.get('/:id/unavailable-dates', async (req, res) => {
  try {
    const carId = req.params.id;
    
    // Find all bookings for this car that are not cancelled
    const bookings = await Booking.find({
      car: carId,
      status: { $in: ['pending', 'confirmed', 'active'] }
    }).select('startDate endDate');

    // Create array of unavailable date ranges
    const unavailableDates = bookings.map(booking => ({
      start: booking.startDate.toISOString().split('T')[0],
      end: booking.endDate.toISOString().split('T')[0]
    }));

    res.json({ unavailableDates });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching unavailable dates' });
  }
});

// Book car form
router.get('/:id/book', requireAuth, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).lean({ virtuals: true });
    if (!car) {
      req.flash('error_msg', 'Car not found');
      return res.redirect('/cars');
    }

    // Get user data from database
    const User = require('../models/User');
    const userId = req.session.user.id || req.session.user._id; // Support both id and _id
    const userData = await User.findById(userId).select('phone licenseNumber firstName lastName').lean();
    
    console.log('=== BOOKING PAGE DEBUG ===');
    console.log('Session User:', req.session.user);
    console.log('User ID:', userId);
    console.log('User Data from DB:', userData);
    console.log('Phone:', userData?.phone);
    console.log('License:', userData?.licenseNumber);
    console.log('========================');

    res.render('cars/book', {
      title: `Book ${car.displayName || car.make + ' ' + car.model}`,
      car,
      userData: userData || {},
      userPhone: userData?.phone || '',
      userLicense: userData?.licenseNumber || ''
    });
  } catch (error) {
    console.error('Error in booking route:', error);
    req.flash('error_msg', 'Error loading booking form');
    res.redirect('/cars');
  }
});

module.exports = router;