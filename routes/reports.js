const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    req.flash('error_msg', 'Access denied. Admin privileges required.');
    return res.redirect('/');
  }
  next();
};

// Reports dashboard
router.get('/', requireAdmin, (req, res) => {
  res.render('reports/dashboard', {
    title: 'Reports Dashboard'
  });
});

// Rental reports by different cars - Enhanced Business Analytics
router.get('/cars', requireAdmin, async (req, res) => {
  try {
    const { startMonth, endMonth, carMake, carModel, format } = req.query;
    
    // Default to current month if no dates provided
    const now = new Date();
    let start, end;
    
    if (startMonth) {
      // Parse start month (format: YYYY-MM)
      const [year, month] = startMonth.split('-');
      start = new Date(parseInt(year), parseInt(month) - 1, 1);
    } else {
      // Default to first day of current month
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    
    if (endMonth) {
      // Parse end month and get last day of that month
      const [year, month] = endMonth.split('-');
      end = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
    } else {
      // Default to last day of current month
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    }
    
    let matchQuery = {
      createdAt: { $gte: start, $lte: end }
    };
    
    // Get all cars for fleet analysis
    const allCars = await Car.find({}).lean();
    const totalFleetSize = allCars.length;
    
    const pipeline = [
      { $match: matchQuery },
      {
        $lookup: {
          from: 'cars',
          localField: 'car',
          foreignField: '_id',
          as: 'carDetails'
        }
      },
      { $unwind: '$carDetails' },
      {
        $match: {
          ...(carMake && { 'carDetails.make': new RegExp(carMake, 'i') }),
          ...(carModel && { 'carDetails.model': new RegExp(carModel, 'i') })
        }
      },
      {
        $group: {
          _id: {
            carId: '$carDetails._id',
            make: '$carDetails.make',
            model: '$carDetails.model',
            year: '$carDetails.year',
            category: '$carDetails.category',
            pricePerDay: '$carDetails.pricePerDay'
          },
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          totalDays: { $sum: '$totalDays' },
          avgRentalDays: { $avg: '$totalDays' },
          avgDailyRate: { $avg: '$dailyRate' },
          completedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ];
    
    const carReports = await Booking.aggregate(pipeline);
    
    // Calculate period length in days
    const periodDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    // Enhance reports with business metrics
    const enhancedReports = carReports.map(report => {
      // Cap utilization at 100% (in case of data issues or overlapping bookings)
      const rawUtilization = (report.totalDays / periodDays) * 100;
      const utilizationRate = Math.min(rawUtilization, 100);
      
      const avgRevenuePerBooking = report.totalRevenue / report.totalBookings;
      const completionRate = (report.completedBookings / report.totalBookings) * 100;
      const revenuePerDay = report.totalRevenue / report.totalDays;
      
      return {
        ...report,
        utilizationRate: utilizationRate.toFixed(1),
        avgRevenuePerBooking: avgRevenuePerBooking.toFixed(2),
        completionRate: completionRate.toFixed(1),
        revenuePerDay: revenuePerDay.toFixed(2),
        performance: utilizationRate > 70 ? 'Excellent' : utilizationRate > 50 ? 'Good' : utilizationRate > 30 ? 'Fair' : 'Poor'
      };
    });
    
    // Calculate summary statistics
    const totalRevenue = enhancedReports.reduce((sum, r) => sum + r.totalRevenue, 0);
    const totalBookings = enhancedReports.reduce((sum, r) => sum + r.totalBookings, 0);
    const totalDaysRented = enhancedReports.reduce((sum, r) => sum + r.totalDays, 0);
    const avgUtilization = enhancedReports.reduce((sum, r) => sum + parseFloat(r.utilizationRate), 0) / (enhancedReports.length || 1);
    const fleetUtilization = (totalDaysRented / (periodDays * totalFleetSize)) * 100;
    
    const summary = {
      totalRevenue: totalRevenue.toFixed(2),
      totalBookings,
      totalDaysRented,
      avgUtilization: avgUtilization.toFixed(1),
      fleetUtilization: fleetUtilization.toFixed(1),
      avgRevenuePerDay: (totalRevenue / totalDaysRented).toFixed(2),
      avgBookingValue: (totalRevenue / totalBookings).toFixed(2),
      periodDays,
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
      activeCars: enhancedReports.length,
      totalFleetSize
    };
    
    // If PDF format requested, generate PDF
    if (format === 'pdf') {
      return res.render('reports/cars-pdf', {
        title: 'Car Rental Business Report',
        reports: enhancedReports,
        summary,
        filters: req.query,
        layout: false // No layout for PDF
      });
    }
    
    res.render('reports/cars', {
      title: 'Car Rental Business Report',
      reports: enhancedReports,
      summary,
      filters: req.query
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error generating car reports');
    res.redirect('/reports');
  }
});

// Popular cars report
router.get('/popular', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, limit = 3 } = req.query;
    
    let matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59')
      };
    }
    
    const pipeline = [
      { $match: matchQuery },
      {
        $lookup: {
          from: 'cars',
          localField: 'car',
          foreignField: '_id',
          as: 'carDetails'
        }
      },
      { $unwind: '$carDetails' },
      {
        $group: {
          _id: {
            carId: '$carDetails._id',
            make: '$carDetails.make',
            model: '$carDetails.model',
            year: '$carDetails.year'
          },
          bookingCount: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          avgRating: { $avg: 5 } // Placeholder for rating system
        }
      },
      { $sort: { bookingCount: -1 } },
      { $limit: parseInt(limit) }
    ];
    
    const popularCars = await Booking.aggregate(pipeline);
    
    res.render('reports/popular', {
      title: 'Most Popular Cars',
      cars: popularCars,
      filters: req.query,
      type: 'popular'
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error generating popular cars report');
    res.redirect('/reports');
  }
});

// Least popular cars report
router.get('/least-popular', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, limit = 3 } = req.query;
    
    // First get all cars
    const allCars = await Car.find({}).lean();
    
    let matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59')
      };
    }
    
    const pipeline = [
      { $match: matchQuery },
      {
        $group: {
          _id: '$car',
          bookingCount: { $sum: 1 }
        }
      }
    ];
    
    const bookingCounts = await Booking.aggregate(pipeline);
    const bookedCarIds = bookingCounts.map(item => item._id.toString());
    
    // Get cars with low or no bookings
    const leastPopularCars = allCars
      .map(car => {
        const bookingData = bookingCounts.find(bc => bc._id.toString() === car._id.toString());
        return {
          _id: {
            carId: car._id,
            make: car.make,
            model: car.model,
            year: car.year
          },
          bookingCount: bookingData ? bookingData.bookingCount : 0,
          totalRevenue: 0
        };
      })
      .sort((a, b) => a.bookingCount - b.bookingCount)
      .slice(0, parseInt(limit));
    
    res.render('reports/popular', {
      title: 'Least Popular Cars',
      cars: leastPopularCars,
      filters: req.query,
      type: 'least-popular'
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error generating least popular cars report');
    res.redirect('/reports');
  }
});

// Customer rental history
router.get('/customer-history', requireAdmin, async (req, res) => {
  try {
    const { customerId, email, startDate, endDate } = req.query;
    
    let userQuery = {};
    if (email) {
      userQuery.email = new RegExp(email, 'i');
    }
    if (customerId) {
      userQuery._id = customerId;
    }
    
    let bookingQuery = {};
    if (startDate && endDate) {
      bookingQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59')
      };
    }
    
    const customers = await User.find(userQuery).lean();
    
    let customerHistory = [];
    
    if (customers.length > 0) {
      const customerIds = customers.map(c => c._id);
      bookingQuery.user = { $in: customerIds };
      
      const bookings = await Booking.find(bookingQuery)
        .populate('user', 'firstName lastName email')
        .populate('car', 'make model year')
        .sort({ createdAt: -1 })
        .lean();
      
      // Group by customer
      const groupedBookings = {};
      bookings.forEach(booking => {
        const customerId = booking.user._id.toString();
        if (!groupedBookings[customerId]) {
          groupedBookings[customerId] = {
            customer: booking.user,
            bookings: [],
            totalSpent: 0,
            totalBookings: 0
          };
        }
        groupedBookings[customerId].bookings.push(booking);
        groupedBookings[customerId].totalSpent += booking.totalAmount;
        groupedBookings[customerId].totalBookings += 1;
      });
      
      customerHistory = Object.values(groupedBookings);
    }
    
    res.render('reports/customer-history', {
      title: 'Customer Rental History',
      customerHistory,
      filters: req.query
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error generating customer history report');
    res.redirect('/reports');
  }
});

// Revenue report
router.get('/revenue', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'month' } = req.query;
    
    let matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59')
      };
    }
    
    let groupFormat;
    switch (groupBy) {
      case 'day':
        groupFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
        break;
      case 'month':
        groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
        break;
      case 'year':
        groupFormat = { $dateToString: { format: "%Y", date: "$createdAt" } };
        break;
      default:
        groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
    }
    
    const pipeline = [
      { $match: matchQuery },
      {
        $group: {
          _id: groupFormat,
          totalRevenue: { $sum: '$totalAmount' },
          totalBookings: { $sum: 1 },
          avgBookingValue: { $avg: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ];
    
    const revenueData = await Booking.aggregate(pipeline);
    
    res.render('reports/revenue', {
      title: 'Revenue Report',
      revenueData,
      filters: req.query
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error generating revenue report');
    res.redirect('/reports');
  }
});

module.exports = router;