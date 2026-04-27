const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Car = require('../models/Car');
const Booking = require('../models/Booking');
const User = require('../models/User');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../public/images/cars');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'car-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    req.flash('error_msg', 'Access denied. Admin privileges required.');
    return res.redirect('/');
  }
  next();
};

// Admin dashboard
router.get('/', requireAdmin, async (req, res) => {
  try {
    const totalCars = await Car.countDocuments();
    const availableCars = await Car.countDocuments({ isAvailable: true });
    const totalBookings = await Booking.countDocuments();
    const activeBookings = await Booking.countDocuments({ status: 'active' });
    const totalUsers = await User.countDocuments({ role: 'customer' });
    
    const recentBookings = await Booking.find()
      .populate('user', 'firstName lastName email')
      .populate('car', 'make model year')
      .sort({ createdAt: -1 })
      .limit(5);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      stats: {
        totalCars,
        availableCars,
        totalBookings,
        activeBookings,
        totalUsers
      },
      recentBookings
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading dashboard');
    res.redirect('/');
  }
});

// Manage cars
router.get('/cars', requireAdmin, async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.render('admin/cars', {
      title: 'Manage Cars',
      cars
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading cars');
    res.redirect('/admin');
  }
});

// Add car form
router.get('/cars/add', requireAdmin, (req, res) => {
  res.render('admin/add-car', {
    title: 'Add New Car'
  });
});

// Add car POST
router.post('/cars', requireAdmin, upload.array('images', 5), async (req, res) => {
  try {
    console.log('Received form data:', req.body);
    console.log('Received files:', req.files);
    
    const carData = { ...req.body };
    
    // Convert string arrays to actual arrays
    if (carData.features && carData.features.trim()) {
      carData.features = carData.features.split(',').map(f => f.trim()).filter(f => f);
    } else {
      carData.features = [];
    }
    
    // Handle uploaded images
    if (req.files && req.files.length > 0) {
      carData.images = req.files.map(file => '/images/cars/' + file.filename);
    } else {
      carData.images = [];
    }
    
    // Convert checkbox to boolean
    carData.isAvailable = carData.isAvailable === 'on' || carData.isAvailable === 'true' || carData.isAvailable === true;
    
    // Ensure numeric fields are numbers
    if (carData.year) carData.year = parseInt(carData.year);
    if (carData.pricePerDay) carData.pricePerDay = parseFloat(carData.pricePerDay);
    if (carData.seats) carData.seats = parseInt(carData.seats);
    if (carData.doors) carData.doors = parseInt(carData.doors);
    if (carData.mileage) carData.mileage = parseInt(carData.mileage);
    
    console.log('Processed car data:', carData);
    
    const car = new Car(carData);
    await car.save();
    
    req.flash('success_msg', 'Car added successfully');
    res.redirect('/admin/cars');
  } catch (error) {
    console.error('Error adding car:', error);
    console.error('Validation errors:', error.errors);
    req.flash('error_msg', 'Error adding car: ' + error.message);
    res.render('admin/add-car', {
      title: 'Add New Car',
      formData: req.body
    });
  }
});

// Edit car form
router.get('/cars/:id/edit', requireAdmin, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      req.flash('error_msg', 'Car not found');
      return res.redirect('/admin/cars');
    }
    
    res.render('admin/edit-car', {
      title: 'Edit Car',
      car
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading car');
    res.redirect('/admin/cars');
  }
});

// Update car
router.put('/cars/:id', requireAdmin, upload.array('images', 5), async (req, res) => {
  try {
    console.log('=== UPDATE CAR DEBUG ===');
    console.log('Car ID:', req.params.id);
    console.log('req.body:', JSON.stringify(req.body, null, 2));
    console.log('req.files:', req.files);
    console.log('existingImages in body:', req.body.existingImages);
    console.log('existingImages type:', typeof req.body.existingImages);
    console.log('existingImages is array?', Array.isArray(req.body.existingImages));
    
    const carData = { ...req.body };
    
    // Handle features
    if (carData.features && carData.features.trim()) {
      carData.features = carData.features.split(',').map(f => f.trim()).filter(f => f);
    } else {
      carData.features = [];
    }
    
    // Handle images - combine existing and new
    let existingImages = [];
    if (carData.existingImages) {
      existingImages = Array.isArray(carData.existingImages) ? carData.existingImages : [carData.existingImages];
      console.log('Processed existingImages:', existingImages);
    }
    
    let newImages = [];
    if (req.files && req.files.length > 0) {
      newImages = req.files.map(file => '/images/cars/' + file.filename);
      console.log('New images uploaded:', newImages);
    }
    
    // Combine existing and new images
    carData.images = [...existingImages, ...newImages];
    console.log('Final combined images array:', carData.images);
    console.log('Total images:', carData.images.length);
    
    // Convert checkbox to boolean
    carData.isAvailable = carData.isAvailable === 'on' || carData.isAvailable === 'true' || carData.isAvailable === true;
    
    // Ensure numeric fields are numbers
    if (carData.year) carData.year = parseInt(carData.year);
    if (carData.pricePerDay) carData.pricePerDay = parseFloat(carData.pricePerDay);
    if (carData.seats) carData.seats = parseInt(carData.seats);
    if (carData.doors) carData.doors = parseInt(carData.doors);
    if (carData.mileage) carData.mileage = parseInt(carData.mileage);
    
    // Remove existingImages from carData as it's not part of the schema
    delete carData.existingImages;
    
    console.log('About to update with:', { images: carData.images });
    
    await Car.findByIdAndUpdate(req.params.id, carData);
    req.flash('success_msg', 'Car updated successfully');
    res.redirect('/admin/cars');
  } catch (error) {
    console.error('Error updating car:', error);
    console.error('Validation errors:', error.errors);
    req.flash('error_msg', 'Error updating car: ' + error.message);
    res.redirect('/admin/cars/' + req.params.id + '/edit');
  }
});

// Delete car
router.delete('/cars/:id', requireAdmin, async (req, res) => {
  try {
    await Car.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Car deleted successfully');
    res.redirect('/admin/cars');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error deleting car');
    res.redirect('/admin/cars');
  }
});

// Manage bookings
router.get('/bookings', requireAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'firstName lastName email')
      .populate('car', 'make model year')
      .sort({ createdAt: -1 });
      
    res.render('admin/bookings', {
      title: 'Manage Bookings',
      bookings
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error loading bookings');
    res.redirect('/admin');
  }
});

// Update booking status
router.put('/bookings/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    await Booking.findByIdAndUpdate(req.params.id, { status });
    req.flash('success_msg', 'Booking status updated');
    res.redirect('/admin/bookings');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error updating booking status');
    res.redirect('/admin/bookings');
  }
});

module.exports = router;