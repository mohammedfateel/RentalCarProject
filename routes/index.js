const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const { semanticSearch } = require('../services/semanticSearch');

// REQUEST METHODS
    // 1. POST - for creating new data in the database or submitting forms (e.g., booking a car, logging in)
    // 2. GET - for retrieving data or rendering pages
    // 3. PUT - for updating existing data
    // 4. DELETE - for removing data

// Home page
router.get('/', async (req, res) => {
  try {
    const featuredCars = await Car.find({ isAvailable: true }).limit(6).lean({ virtuals: true });
    res.render('index', { 
      title: 'Welcome to CarRental',
      featuredCars: featuredCars || []
    });
  } catch (error) {
    console.error(error);
    res.render('index', { 
      title: 'Welcome to CarRental',
      featuredCars: []
    });
  }
});

// About page
router.get('/about', (req, res) => {
  res.render('about', { title: 'About Us' });
});

// Contact page
router.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact Us' });
});

// Search cars with AI-Powered Semantic Search
router.get('/search', async (req, res) => {
  try {
    const {
      q,
      location,
      startDate,
      endDate,
      category,
      minPrice,
      maxPrice
    } = req.query;
    let query = { isAvailable: true };
    
    // Apply filters (except text search)
    // Location filter
    if (location && location.trim()) {
      query.location = location.trim();
    }
    
    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Price range filter
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) {
        query.pricePerDay.$gte = parseFloat(minPrice);
      }
      if (maxPrice) {
        query.pricePerDay.$lte = parseFloat(maxPrice);
      }
    }

    // Get cars matching the filters
    let cars = await Car.find(query).lean({ virtuals: true });
    let semanticInfo = null;
    
    // Filter by date availability if dates are provided
    if (startDate && endDate) {
      const Booking = require('../models/Booking');
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      // Find bookings that overlap with the requested dates
      const overlappingBookings = await Booking.find({
        status: { $in: ['pending', 'confirmed'] },
        $or: [
          { startDate: { $lte: end }, endDate: { $gte: start } }
        ]
      }).distinct('car');
      
      // Filter out cars that have overlapping bookings
      cars = cars.filter(car => !overlappingBookings.some(bookingCarId => bookingCarId.toString() === car._id.toString()));
    }
    
    // Apply AI-Powered Semantic Search if query text is provided
    let fallbackWarning = null;
    if (q && q.trim()) {
      // Use minimum threshold of 0.5 always, slightly higher when no filters
      const hasFilters = category || location || minPrice || maxPrice || startDate || endDate;
      const adaptiveMinScore = hasFilters ? 0.50 : 0.55;
      
      const semanticResult = await semanticSearch(q.trim(), cars, {
        minScore: adaptiveMinScore,
        topK: 30
      });
      semanticInfo = semanticResult?.stats || null;
      
      // Check if fallback was used and set warning
      if (semanticResult?.stats?.fallback) {
        fallbackWarning = `⚠️ No accurate AI matches found for "${q}". Showing keyword-based results instead.`;
      }
      
      // Only use semantic results if they actually filtered (not fallback)
      if (semanticResult && !semanticResult.stats?.fallback) {
        cars = semanticResult.cars;
      } else if (semanticResult?.stats?.fallback) {
        // If fallback occurred, still use lexical filtering from fallback
        cars = semanticResult.cars;
      }
      
      console.log('Semantic Search Info:', JSON.stringify(semanticInfo, null, 2));
      console.log(`Applied AI search with threshold: ${adaptiveMinScore}, Returned: ${cars.length} cars`);
    }
    
    // Get distinct values ONLY from available cars (not from all database)
    const availableCars = await Car.find({ isAvailable: true });
    const categories = [...new Set(availableCars.map(car => car.category).filter(Boolean))].sort();
    const locations = [...new Set(availableCars.map(car => car.location).filter(Boolean))].sort();
    
    res.render('search', {
      title: 'Search Results',
      cars,
      categories,
      locations,
      semanticInfo,
      searchParams: req.query,
      fallbackWarning
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error searching for cars');
    res.redirect('/');
  }
});

module.exports = router;