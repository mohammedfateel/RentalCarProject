// Test values for booking system
module.exports = {
  // Test Users
  testUsers: [
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@test.com',
      password: 'password123',
      phone: '+97312345678',
      licenseNumber: 'BH123456',
      dateOfBirth: new Date('1990-05-15'),
      role: 'customer'
    },
    {
      firstName: 'Sarah',
      lastName: 'Smith',
      email: 'sarah.smith@test.com',
      password: 'password123',
      phone: '+97387654321',
      licenseNumber: 'BH789012',
      dateOfBirth: new Date('1985-08-22'),
      role: 'customer'
    },
    {
      firstName: 'Ahmed',
      lastName: 'Al-Khalifa',
      email: 'ahmed.alkhalifa@test.com',
      password: 'password123',
      phone: '+97399887766',
      licenseNumber: 'BH345678',
      dateOfBirth: new Date('1992-03-10'),
      role: 'customer'
    }
  ],

  // Test Bookings Scenarios
  testBookings: [
    {
      name: 'Daily Rental - 3 Days',
      rentalType: 'daily',
      startDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 1);
        return date;
      },
      endDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 4);
        return date;
      },
      additionalServices: [
        { name: 'GPS Navigation', price: 10 },
        { name: 'Child Safety Seat', price: 15 }
      ],
      driverLicense: 'BH123456',
      contactPhone: '+97312345678',
      notes: 'Please have the car ready by 9 AM'
    },
    {
      name: 'Weekly Rental - 7 Days',
      rentalType: 'weekly',
      startDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 2);
        return date;
      },
      endDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 9);
        return date;
      },
      additionalServices: [
        { name: 'Additional Driver', price: 20 },
        { name: 'Full Insurance', price: 25 }
      ],
      driverLicense: 'BH789012',
      contactPhone: '+97387654321',
      notes: 'Need vehicle for business trip'
    },
    {
      name: 'Monthly Rental - 30 Days',
      rentalType: 'monthly',
      startDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 5);
        return date;
      },
      endDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 35);
        return date;
      },
      additionalServices: [
        { name: 'GPS Navigation', price: 10 },
        { name: 'Additional Driver', price: 20 },
        { name: 'Full Insurance', price: 25 }
      ],
      driverLicense: 'BH345678',
      contactPhone: '+97399887766',
      notes: 'Long term rental for family visit'
    },
    {
      name: 'Weekend Rental - 2 Days',
      rentalType: 'daily',
      startDate: () => {
        const date = new Date();
        const day = date.getDay();
        const daysUntilFriday = (5 - day + 7) % 7;
        date.setDate(date.getDate() + daysUntilFriday);
        return date;
      },
      endDate: () => {
        const date = new Date();
        const day = date.getDay();
        const daysUntilSunday = (7 - day + 7) % 7;
        date.setDate(date.getDate() + daysUntilSunday);
        return date;
      },
      additionalServices: [],
      driverLicense: 'BH123456',
      contactPhone: '+97312345678',
      notes: 'Weekend trip to beach'
    },
    {
      name: 'Business Trip - 5 Days',
      rentalType: 'daily',
      startDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 10);
        return date;
      },
      endDate: () => {
        const date = new Date();
        date.setDate(date.getDate() + 15);
        return date;
      },
      additionalServices: [
        { name: 'GPS Navigation', price: 10 }
      ],
      driverLicense: 'BH789012',
      contactPhone: '+97387654321',
      notes: 'Corporate event - need professional car'
    }
  ],

  // Additional Service Options
  additionalServices: [
    { name: 'GPS Navigation', price: 10, description: 'Latest GPS navigation system' },
    { name: 'Child Safety Seat', price: 15, description: 'Safety seat for children under 5 years' },
    { name: 'Additional Driver', price: 20, description: 'Add a second driver to the booking' },
    { name: 'Full Insurance', price: 25, description: 'Comprehensive coverage with zero excess' },
    { name: 'WiFi Hotspot', price: 8, description: 'Mobile WiFi device for internet on the go' },
    { name: 'Baby Seat', price: 12, description: 'Infant car seat for babies' },
    { name: 'Snow Chains', price: 18, description: 'Winter driving equipment' },
    { name: 'Roof Rack', price: 15, description: 'Additional storage on roof' }
  ],

  // Locations in Bahrain
  locations: [
    'Manama',
    'Riffa',
    'Muharraq',
    'Isa Town',
    'Sitra',
    'Hamad Town',
    'Jidhafs',
    'Budaiya',
    'Amwaj Islands',
    'Seef',
    'Diplomatic Area',
    'Bahrain International Airport'
  ],

  // Booking Status Flow
  bookingStatuses: [
    { status: 'pending', description: 'Booking created, awaiting payment' },
    { status: 'confirmed', description: 'Payment confirmed, booking active' },
    { status: 'active', description: 'Vehicle picked up, rental in progress' },
    { status: 'completed', description: 'Vehicle returned, rental completed' },
    { status: 'cancelled', description: 'Booking cancelled by customer or admin' },
    { status: 'returned', description: 'Vehicle returned and checked' }
  ],

  // Payment Methods
  paymentMethods: ['credit_card', 'debit_card', 'paypal', 'cash'],

  // Rental Type Discounts
  rentalDiscounts: {
    daily: { multiplier: 1.0, discount: '0%', description: 'Standard daily rate' },
    weekly: { multiplier: 0.9, discount: '10%', description: 'Save 10% on weekly rentals' },
    monthly: { multiplier: 0.8, discount: '20%', description: 'Save 20% on monthly rentals' }
  },

  // Form Validation Test Data
  validationTests: {
    valid: {
      driverLicense: ['BH123456', 'BH789012', 'BH345678', '123456789'],
      contactPhone: ['+97312345678', '+973 1234 5678', '17123456', '+973-1234-5678'],
      email: ['user@example.com', 'test.user@test.com', 'john.doe@carrental.bh']
    },
    invalid: {
      driverLicense: ['', 'ABC', '123', null],
      contactPhone: ['', '123', 'invalid', null],
      email: ['', 'invalid', 'test@', '@test.com', null]
    }
  },

  // Date Scenarios for Testing
  dateScenarios: {
    // Valid date ranges
    validRanges: [
      {
        name: '1 Day',
        getDates: () => ({
          start: new Date(Date.now() + 24 * 60 * 60 * 1000),
          end: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
        })
      },
      {
        name: '3 Days',
        getDates: () => ({
          start: new Date(Date.now() + 24 * 60 * 60 * 1000),
          end: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
        })
      },
      {
        name: '1 Week',
        getDates: () => ({
          start: new Date(Date.now() + 24 * 60 * 60 * 1000),
          end: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000)
        })
      },
      {
        name: '2 Weeks',
        getDates: () => ({
          start: new Date(Date.now() + 24 * 60 * 60 * 1000),
          end: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        })
      },
      {
        name: '1 Month',
        getDates: () => ({
          start: new Date(Date.now() + 24 * 60 * 60 * 1000),
          end: new Date(Date.now() + 31 * 24 * 60 * 60 * 1000)
        })
      }
    ],
    // Invalid date ranges
    invalidRanges: [
      {
        name: 'Past Start Date',
        getDates: () => ({
          start: new Date(Date.now() - 24 * 60 * 60 * 1000),
          end: new Date(Date.now() + 24 * 60 * 60 * 1000)
        })
      },
      {
        name: 'End Before Start',
        getDates: () => ({
          start: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
        })
      },
      {
        name: 'Same Day',
        getDates: () => {
          const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
          return { start: date, end: date };
        }
      }
    ]
  },

  // Helper function to calculate expected booking cost
  calculateBookingCost(pricePerDay, startDate, endDate, additionalServices = [], rentalType = 'daily') {
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const discounts = this.rentalDiscounts;
    const multiplier = discounts[rentalType]?.multiplier || 1.0;
    
    const baseCost = days * pricePerDay * multiplier;
    const servicesCost = additionalServices.reduce((sum, service) => sum + service.price, 0);
    const totalCost = baseCost + servicesCost;
    
    return {
      days,
      pricePerDay: pricePerDay * multiplier,
      baseCost: Math.round(baseCost * 100) / 100,
      servicesCost,
      totalCost: Math.round(totalCost * 100) / 100,
      discount: discounts[rentalType]?.discount || '0%'
    };
  },

  // Generate random booking data
  generateRandomBooking() {
    const startDays = Math.floor(Math.random() * 30) + 1;
    const duration = Math.floor(Math.random() * 14) + 1;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + startDays);
    
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + duration);
    
    const rentalTypes = ['daily', 'weekly', 'monthly'];
    const rentalType = duration >= 28 ? 'monthly' : duration >= 7 ? 'weekly' : 'daily';
    
    const allServices = this.additionalServices;
    const numServices = Math.floor(Math.random() * 3);
    const selectedServices = [];
    for (let i = 0; i < numServices; i++) {
      const service = allServices[Math.floor(Math.random() * allServices.length)];
      if (!selectedServices.find(s => s.name === service.name)) {
        selectedServices.push({ name: service.name, price: service.price });
      }
    }
    
    const location = this.locations[Math.floor(Math.random() * this.locations.length)];
    
    return {
      startDate,
      endDate,
      pickupLocation: location,
      dropoffLocation: location,
      rentalType,
      additionalServices: selectedServices,
      driverLicense: `BH${Math.floor(Math.random() * 900000 + 100000)}`,
      contactPhone: `+9731234${Math.floor(Math.random() * 9000 + 1000)}`,
      notes: `Auto-generated test booking - ${duration} days`
    };
  }
};
