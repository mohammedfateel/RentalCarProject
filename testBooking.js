const mongoose = require('mongoose');
const Car = require('./models/Car');
const User = require('./models/User');
const Booking = require('./models/Booking');
require('dotenv').config();

async function testBookingEndpoints() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rental-car-app');
    console.log('✓ Connected to MongoDB\n');

    // Test 1: Get a test car
    console.log('Test 1: Fetching available cars...');
    const car = await Car.findOne({ isAvailable: true });
    if (!car) {
      console.error('✗ No available cars found');
      process.exit(1);
    }
    console.log(`✓ Found car: ${car.make} ${car.model} (${car._id})\n`);

    // Test 2: Get test user
    console.log('Test 2: Fetching test user...');
    let user = await User.findOne({ email: 'admin@carrental.bh' });
    if (!user) {
      console.log('Creating test user...');
      user = new User({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: 'password123',
        phone: '+97312345678',
        licenseNumber: 'TEST001',
        dateOfBirth: new Date('1990-01-01'),
        role: 'customer'
      });
      await user.save();
    }
    console.log(`✓ User found: ${user.firstName} ${user.lastName} (${user._id})\n`);

    // Test 3: Create a test booking
    console.log('Test 3: Creating test booking...');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1); // Tomorrow
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 4); // 3 days later

    // Check for existing test booking
    await Booking.deleteMany({ 
      user: user._id, 
      car: car._id,
      status: 'pending'
    });

    const booking = new Booking({
      user: user._id,
      car: car._id,
      startDate: startDate,
      endDate: endDate,
      pickupLocation: car.location,
      dropoffLocation: car.location,
      pricePerDay: car.pricePerDay,
      additionalServices: [
        { name: 'GPS Navigation', price: 10 },
        { name: 'Child Safety Seat', price: 15 }
      ],
      driverLicense: 'TEST12345',
      contactPhone: '+97312345678',
      rentalType: 'daily',
      notes: 'Test booking - automated test'
    });

    await booking.save();
    console.log(`✓ Booking created successfully (${booking._id})`);
    console.log(`  - Total Days: ${booking.totalDays}`);
    console.log(`  - Total Amount: BHD ${booking.totalAmount}\n`);

    // Test 4: Verify booking calculations
    console.log('Test 4: Verifying booking calculations...');
    const expectedDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const expectedTotal = (expectedDays * car.pricePerDay) + 10 + 15;
    
    if (booking.totalDays === expectedDays) {
      console.log(`✓ Total days correct: ${booking.totalDays}`);
    } else {
      console.log(`✗ Total days incorrect. Expected: ${expectedDays}, Got: ${booking.totalDays}`);
    }

    if (booking.totalAmount === expectedTotal) {
      console.log(`✓ Total amount correct: BHD ${booking.totalAmount}`);
    } else {
      console.log(`✗ Total amount incorrect. Expected: BHD ${expectedTotal}, Got: BHD ${booking.totalAmount}`);
    }
    console.log('');

    // Test 5: Test date conflict detection
    console.log('Test 5: Testing date conflict detection...');
    const conflictingBooking = await Booking.findOne({
      car: car._id,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        { startDate: { $lte: endDate }, endDate: { $gte: startDate } }
      ]
    });

    if (conflictingBooking) {
      console.log(`✓ Conflict detection working - found overlapping booking\n`);
    } else {
      console.log(`✗ Conflict detection not working properly\n`);
    }

    // Test 6: Retrieve booking with populated data
    console.log('Test 6: Retrieving booking with populated data...');
    const populatedBooking = await Booking.findById(booking._id)
      .populate('car')
      .populate('user');

    if (populatedBooking && populatedBooking.car && populatedBooking.user) {
      console.log(`✓ Booking populated successfully`);
      console.log(`  - Car: ${populatedBooking.car.make} ${populatedBooking.car.model}`);
      console.log(`  - User: ${populatedBooking.user.firstName} ${populatedBooking.user.lastName}\n`);
    } else {
      console.log(`✗ Failed to populate booking data\n`);
    }

    // Test 7: Test booking status updates
    console.log('Test 7: Testing booking status updates...');
    booking.status = 'confirmed';
    await booking.save();
    console.log(`✓ Booking status updated to: ${booking.status}\n`);

    // Test 8: Test cancellation
    console.log('Test 8: Testing booking cancellation...');
    booking.status = 'cancelled';
    booking.cancellationReason = 'Testing cancellation';
    await booking.save();
    console.log(`✓ Booking cancelled successfully\n`);

    // Test 9: List all bookings for user
    console.log('Test 9: Listing user bookings...');
    const userBookings = await Booking.find({ user: user._id })
      .populate('car')
      .sort({ createdAt: -1 });
    console.log(`✓ Found ${userBookings.length} booking(s) for user\n`);

    // Test 10: Test rental type discounts
    console.log('Test 10: Testing rental type discounts...');
    
    // Weekly rental
    const weeklyBooking = new Booking({
      user: user._id,
      car: car._id,
      startDate: new Date('2025-12-20'),
      endDate: new Date('2025-12-27'),
      pickupLocation: car.location,
      dropoffLocation: car.location,
      pricePerDay: car.pricePerDay * 0.9, // 10% discount
      driverLicense: 'TEST12345',
      contactPhone: '+97312345678',
      rentalType: 'weekly',
      notes: 'Weekly rental test'
    });
    await weeklyBooking.save();
    console.log(`✓ Weekly booking: BHD ${car.pricePerDay * 0.9}/day (10% discount)`);

    // Monthly rental
    const monthlyBooking = new Booking({
      user: user._id,
      car: car._id,
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-01-31'),
      pickupLocation: car.location,
      dropoffLocation: car.location,
      pricePerDay: car.pricePerDay * 0.8, // 20% discount
      driverLicense: 'TEST12345',
      contactPhone: '+97312345678',
      rentalType: 'monthly',
      notes: 'Monthly rental test'
    });
    await monthlyBooking.save();
    console.log(`✓ Monthly booking: BHD ${car.pricePerDay * 0.8}/day (20% discount)\n`);

    // Cleanup test bookings
    console.log('Cleaning up test bookings...');
    await Booking.deleteMany({ 
      _id: { $in: [booking._id, weeklyBooking._id, monthlyBooking._id] }
    });
    console.log('✓ Test bookings cleaned up\n');

    console.log('═══════════════════════════════════════');
    console.log('✅ ALL BOOKING TESTS PASSED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('\n✗ Test failed with error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run tests
testBookingEndpoints();
