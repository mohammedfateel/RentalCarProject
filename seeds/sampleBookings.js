const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Car = require('../models/Car');

async function createSampleBookings() {
  try {
    // Connect to database
    await mongoose.connect('mongodb://localhost:27017/rental-car-app');
    console.log('Connected to MongoDB');

    // Get cars
    const cars = await Car.find().limit(10);
    if (cars.length === 0) {
      console.log('Please make sure you have cars in the database first');
      process.exit(1);
    }

    // Create sample users if they don't exist
    let users = await User.find({ role: 'customer' }).limit(3);
    if (users.length < 3) {
      console.log('Creating sample users...');
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      
      const sampleUsers = [
        {
          firstName: 'Ahmed',
          lastName: 'Al-Khalifa',
          email: 'ahmed@example.com',
          password: await bcrypt.hash('password123', salt),
          phone: '+973 1234 5678',
          licenseNumber: 'DL123456789',
          dateOfBirth: new Date('1990-05-15'),
          role: 'customer'
        },
        {
          firstName: 'Fatima',
          lastName: 'Al-Sabah',
          email: 'fatima@example.com',
          password: await bcrypt.hash('password123', salt),
          phone: '+973 9876 5432',
          licenseNumber: 'DL987654321',
          dateOfBirth: new Date('1985-08-22'),
          role: 'customer'
        },
        {
          firstName: 'Mohammed',
          lastName: 'Al-Thani',
          email: 'mohammed@example.com',
          password: await bcrypt.hash('password123', salt),
          phone: '+973 4567 8901',
          licenseNumber: 'DL456789123',
          dateOfBirth: new Date('1992-12-10'),
          role: 'customer'
        }
      ];
      
      await User.insertMany(sampleUsers);
      users = await User.find({ role: 'customer' }).limit(3);
      console.log(`Created ${users.length} sample users`);
    }

    // Create sample bookings
    const sampleBookings = [
      {
        user: users[0]._id,
        car: cars[0]._id,
        startDate: new Date('2024-09-01'),
        endDate: new Date('2024-09-05'),
        pickupLocation: 'Manama Airport',
        dropoffLocation: 'Manama Airport',
        pricePerDay: cars[0].pricePerDay,
        totalDays: 4,
        totalAmount: cars[0].pricePerDay * 4,
        status: 'completed',
        paymentStatus: 'paid',
        driverLicense: 'DL123456789',
        contactPhone: '+973 1234 5678',
        rentalType: 'daily',
        paymentMethod: 'credit_card',
        paymentDate: new Date('2024-09-01')
      },
      {
        user: users[1]._id,
        car: cars[1]._id,
        startDate: new Date('2024-09-10'),
        endDate: new Date('2024-09-17'),
        pickupLocation: 'Seef Mall',
        dropoffLocation: 'Bahrain Mall',
        pricePerDay: cars[1].pricePerDay,
        totalDays: 7,
        totalAmount: cars[1].pricePerDay * 7,
        status: 'returned',
        paymentStatus: 'paid',
        driverLicense: 'DL987654321',
        contactPhone: '+973 9876 5432',
        rentalType: 'weekly',
        paymentMethod: 'cash',
        paymentDate: new Date('2024-09-10'),
        returnDate: new Date('2024-09-17'),
        returnInfo: {
          mileage: 1250,
          fuelLevel: 75,
          condition: 'good',
          damage: 'none',
          additionalCharges: 0,
          chargeReasons: []
        }
      },
      {
        user: users[0]._id,
        car: cars[2]._id,
        startDate: new Date('2024-09-15'),
        endDate: new Date('2024-09-20'),
        pickupLocation: 'Riffa',
        dropoffLocation: 'Riffa',
        pricePerDay: cars[2].pricePerDay,
        totalDays: 5,
        totalAmount: cars[2].pricePerDay * 5,
        status: 'active',
        paymentStatus: 'paid',
        driverLicense: 'DL123456789',
        contactPhone: '+973 1234 5678',
        rentalType: 'daily',
        paymentMethod: 'credit_card',
        paymentDate: new Date('2024-09-15')
      },
      {
        user: users[2]._id,
        car: cars[0]._id, // Same car as first booking (popular car)
        startDate: new Date('2024-09-25'),
        endDate: new Date('2024-10-25'),
        pickupLocation: 'Muharraq',
        dropoffLocation: 'Sitra',
        pricePerDay: cars[0].pricePerDay * 0.8, // Monthly discount
        totalDays: 30,
        totalAmount: cars[0].pricePerDay * 0.8 * 30,
        status: 'confirmed',
        paymentStatus: 'pending',
        driverLicense: 'DL456789123',
        contactPhone: '+973 4567 8901',
        rentalType: 'monthly',
        paymentMethod: 'credit_card'
      },
      {
        user: users[1]._id,
        car: cars[3]._id,
        startDate: new Date('2024-10-01'),
        endDate: new Date('2024-10-03'),
        pickupLocation: 'Hamad Town',
        dropoffLocation: 'Isa Town',
        pricePerDay: cars[3].pricePerDay,
        totalDays: 2,
        totalAmount: cars[3].pricePerDay * 2,
        status: 'completed',
        paymentStatus: 'paid',
        driverLicense: 'DL987654321',
        contactPhone: '+973 9876 5432',
        rentalType: 'daily',
        paymentMethod: 'cash',
        paymentDate: new Date('2024-10-01')
      }
    ];

    // Clear existing bookings (optional)
    console.log('Clearing existing sample bookings...');
    await Booking.deleteMany({});

    // Insert sample bookings
    console.log('Creating sample bookings...');
    const createdBookings = await Booking.insertMany(sampleBookings);
    console.log(`Created ${createdBookings.length} sample bookings`);

    console.log('Sample bookings created successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Error creating sample bookings:', error);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  createSampleBookings();
}

module.exports = createSampleBookings;