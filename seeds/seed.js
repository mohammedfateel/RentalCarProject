const mongoose = require('mongoose');
const Car = require('../models/Car');
const User = require('../models/User');
require('dotenv').config();

// Connect to database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rental-car-app')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Sample car data
const sampleCars = [
  // Chevrolet Camaro
  {
    make: 'Chevrolet',
    model: 'Camaro SS',
    year: 2018,
    category: 'Premium',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 4,
    doors: 2,
    color: 'Blue',
    licensePlate: '10101021',
    mileage: 60000,
    pricePerDay: 95,
    location: 'Zinj',
    features: ['Air Conditioning', 'Bluetooth', 'V8 Engine', 'Sport Mode', 'Premium Sound System', 'Rear Camera'],
    description: 'Powerful American muscle car with V8 engine delivering thrilling performance and iconic styling.',
    images: ['https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop']
  },
  {
    make: 'Toyota',
    model: 'Highlander',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 8,
    doors: 5,
    color: 'White',
    licensePlate: 'HIGH01',
    mileage: 12000,
    pricePerDay: 70,
    location: 'Riffa',
    features: ['AWD', 'Third Row Seating', 'Apple CarPlay', 'Blind Spot Monitor', 'Power Liftgate'],
    description: 'Three-row family SUV combining comfort, safety, and versatility for long journeys.',
    images: ['https://di-uploads-pod42.dealerinspire.com/stevelanderstoyota/uploads/2022/06/Screen-Shot-2022-06-01-at-8.12.59-PM.png']
  },
  {
    make: 'Toyota',
    model: 'Land Cruiser GR Sport',
    year: 2022,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 8,
    doors: 5,
    color: 'Black',
    licensePlate: 'LC001',
    mileage: 28000,
    pricePerDay: 110,
    location: 'Muharraq',
    features: ['4WD', 'Off-Road Package', 'Leather Interior', 'Multi-Terrain Select', 'Crawl Control'],
    description: 'Legendary full-size SUV built for ultimate luxury and extreme off-road capability.',
    images: ['https://images.kb-qatar.com/11011/4969/knightsbridge-automotive-lg.jpg']
  },

  // Honda Models  
  {
    make: 'Honda',
    model: 'Fit',
    year: 2023,
    category: 'Economy',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'White',
    licensePlate: 'FIT001',
    mileage: 9000,
    pricePerDay: 30,
    location: 'Sitra',
    features: ['Magic Seats', 'Touchscreen', 'Rearview Camera', 'Lane Keep Assist'],
    description: 'Versatile subcompact with innovative seating configurations and excellent fuel economy.',
    images: ['https://topauto.co.za/wp-content/uploads/2023/12/2023-Honda-Fit-Hybrid-Header-2.jpg']
  },
  {
    make: 'Honda',
    model: 'Pilot',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 8,
    doors: 5,
    color: 'Blue',
    licensePlate: 'PIL001',
    mileage: 15000,
    pricePerDay: 68,
    location: 'Hamad Town',
    features: ['AWD', 'Third Row Seating', 'Wireless Charging', 'Hands-Free Tailgate', 'Honda Sensing'],
    description: 'Spacious three-row SUV designed for families seeking comfort and advanced safety.',
    images: ['https://di-uploads-pod16.dealerinspire.com/pattypeckhonda/uploads/2022/12/2023-honda-pilot.png']
  },

  // Mazda Models
  {
    make: 'Mazda',
    model: 'CX-5',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 5,
    color: 'Red',
    licensePlate: 'CX5001',
    mileage: 11000,
    pricePerDay: 52,
    location: 'Isa Town',
    features: ['AWD', 'Bose Audio', 'Head-Up Display', 'i-Activsense Safety', 'Premium Interior'],
    description: 'Stylish compact SUV with upscale interior and engaging driving dynamics.',
    images: ['https://content.api.news/v3/images/bin/c904c0f645efde977fb31df1db8085f7']
  },
  {
    make: 'Mazda',
    model: 'Mazda3',
    year: 2023,
    category: 'Compact',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'Gray',
    licensePlate: 'MZ3001',
    mileage: 8000,
    pricePerDay: 38,
    location: 'Manama',
    features: ['Premium Sound', 'Adaptive Cruise Control', 'Leather Steering Wheel', 'LED Lighting'],
    description: 'Refined compact sedan offering premium feel and sporty handling at an affordable price.',
    images: ['https://pictures.dealer.com/r/ramseymazdanj/1957/d015ee68bc866253b380841d979ed813x.jpg']
  },

  // Nissan Models
  {
    make: 'Nissan',
    model: 'Kicks',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 5,
    color: 'Orange',
    licensePlate: 'KIK001',
    mileage: 7000,
    pricePerDay: 42,
    location: 'Riffa',
    features: ['Automatic Emergency Braking', 'Around View Monitor', 'Bose Audio', 'Intelligent Cruise'],
    description: 'Subcompact crossover with bold styling and impressive technology features.',
    images: ['https://di-uploads-pod13.dealerinspire.com/andersonnissan/uploads/2023/05/403046-2023-nissan-kicks.jpg']
  },
  {
    make: 'Nissan',
    model: 'Armada',
    year: 2022,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 8,
    doors: 5,
    color: 'White',
    licensePlate: 'ARM001',
    mileage: 30000,
    pricePerDay: 85,
    location: 'Muharraq',
    features: ['4WD', 'Captain Chairs', 'DVD Entertainment', 'Tow Package', 'Memory Seats'],
    description: 'Full-size SUV offering powerful performance and luxurious accommodations for eight.',
    images: ['https://www.dubicars.com/images/7655c5/w_1300x760/ghazni-motors/5811f0b6-c034-451d-a2f7-70fe0d82301a.jpeg']
  },

  // BMW Models
  {
    make: 'BMW',
    model: '530i',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'Black',
    licensePlate: 'BMW530',
    mileage: 10000,
    pricePerDay: 85,
    location: 'Sitra',
    features: ['Gesture Control', 'Harman Kardon Audio', 'Adaptive LED Headlights', 'Comfort Access'],
    description: 'Executive sedan delivering refined luxury, advanced technology, and dynamic performance.',
    images: ['https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop']
  },
  {
    make: 'BMW',
    model: 'X3',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 5,
    color: 'Gray',
    licensePlate: 'BMWX3',
    mileage: 14000,
    pricePerDay: 78,
    location: 'Hamad Town',
    features: ['xDrive AWD', 'Panoramic Roof', 'Parking Assist', 'Live Cockpit Professional'],
    description: 'Compact luxury SUV blending sportiness with practicality and premium comfort.',
    images: ['https://images.carexpert.com.au/resize/960/-/cms/v1/media/2022-05-220503bmw-x3-m40istill-27.jpg']
  },

  // Mercedes-Benz Models
  {
    make: 'Mercedes-Benz',
    model: 'E-Class',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'White',
    licensePlate: 'MBE001',
    mileage: 9000,
    pricePerDay: 95,
    location: 'Isa Town',
    features: ['MBUX Augmented Reality', 'Air Balance Fragrance', 'Multibeam LED', 'Energizing Comfort'],
    description: 'Mid-size luxury sedan epitomizing elegance, innovation, and supreme comfort.',
    images: ['https://img.cdn.dragon2000.net/C3132/U1400/IMG_36995-large.jpg']
  },
  {
    make: 'Mercedes-Benz',
    model: 'GLC',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 5,
    color: 'Matte Black',
    licensePlate: 'MBGLC1',
    mileage: 11000,
    pricePerDay: 88,
    location: 'Manama',
    features: ['4MATIC AWD', 'MBUX System', 'Burmester Sound', 'Active Parking Assist'],
    description: 'Compact luxury SUV combining sophisticated design with cutting-edge technology.',
    images: ['https://img.sm360.ca/images/article/groupe-grenier/120554//23c0231_0111696532844666.jpg']
  },

  // Audi Models
  {
    make: 'Audi',
    model: 'Q5',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 5,
    color: 'Blue',
    licensePlate: 'AUQ5',
    mileage: 13000,
    pricePerDay: 82,
    location: 'Riffa',
    features: ['Quattro AWD', 'Virtual Cockpit Plus', 'Bang & Olufsen 3D Audio', 'Matrix LED Headlights'],
    description: 'Premium compact SUV offering refined performance and advanced driver assistance.',
    images: ['https://i.pinimg.com/736x/fa/56/10/fa56107bb98936d09941f8078d3e3e9d.jpg']
  },
  {
    make: 'Audi',
    model: 'A6',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'Black',
    licensePlate: 'AUA6',
    mileage: 12000,
    pricePerDay: 90,
    location: 'Muharraq',
    features: ['Mild Hybrid System', 'MMI Touch Response', 'Adaptive Air Suspension', 'Head-Up Display'],
    description: 'Executive sedan showcasing technological sophistication and elegant design.',
    images: ['https://i.pinimg.com/1200x/0d/c3/9a/0dc39a6f5ac8b1d7f5f5f7fe7af389b1.jpg']
  },

  // Lexus Models
  {
    make: 'Lexus',
    model: 'RX',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    seats: 5,
    doors: 5,
    color: 'White',
    licensePlate: 'LEXRX1',
    mileage: 10000,
    pricePerDay: 85,
    location: 'Sitra',
    features: ['Hybrid Powertrain', 'Mark Levinson Audio', 'Panoramic View Monitor', 'Lexus Safety System+'],
    description: 'Luxury hybrid SUV delivering exceptional refinement, reliability, and fuel efficiency.',
    images: ['https://i.pinimg.com/1200x/61/7e/6c/617e6cb3373b3722a7e63868dc5dfb1a.jpg']
  },
  {
    make: 'Lexus',
    model: 'LS',
    year: 2022,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'Gray',
    licensePlate: 'LEXLS1',
    mileage: 18000,
    pricePerDay: 105,
    location: 'Hamad Town',
    features: ['Executive Rear Seats', 'Kiriko Glass Accents', '28-Way Adjustable Seats', 'Air Suspension'],
    description: 'Flagship luxury sedan offering unparalleled comfort and Japanese craftsmanship.',
    images: ['https://i.pinimg.com/1200x/f4/da/dc/f4dadc599563b7dd239cb7f8203c5e85.jpg']
  },

  // Volkswagen Models
  {
    make: 'Volkswagen',
    model: 'Golf',
    year: 2023,
    category: 'Compact',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'White',
    licensePlate: 'GLF001',
    mileage: 8000,
    pricePerDay: 40,
    location: 'Isa Town',
    features: ['Digital Cockpit', 'Adaptive Cruise Control', 'Park Assist', 'App-Connect'],
    description: 'Versatile hatchback known for quality build, practicality, and European driving feel.',
    images: ['https://i.pinimg.com/736x/dc/c8/a4/dcc8a462a8a7798d2805f0b56cc34c3f.jpg']
  },
  {
    make: 'Volkswagen',
    model: 'Tiguan',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 7,
    doors: 5,
    color: 'Gray',
    licensePlate: 'TIG001',
    mileage: 16000,
    pricePerDay: 58,
    location: 'Manama',
    features: ['4MOTION AWD', 'Digital Cockpit Pro', 'Area View', 'IQ.DRIVE Assistance'],
    description: 'Practical three-row SUV offering German engineering and spacious interior.',
    images: ['https://i.pinimg.com/1200x/ac/e0/95/ace095b132d94deb34a965c474bdbfd0.jpg']
  },

  // Jeep Models
  {
    make: 'Jeep',
    model: 'Wrangler',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'Yellow',
    licensePlate: 'WRA001',
    mileage: 12000,
    pricePerDay: 75,
    location: 'Riffa',
    features: ['4WD', 'Removable Doors', 'Off-Road Tires', 'Rock-Trac System', 'Skid Plates'],
    description: 'Iconic off-roader built for adventure with legendary capability and open-air freedom.',
    images: ['https://i.pinimg.com/1200x/dd/2e/a8/dd2ea820e0ffcaa581b3dc7bbe26d807.jpg']
  },
  {
    make: 'Jeep',
    model: 'Grand Cherokee',
    year: 2023,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 7,
    doors: 5,
    color: 'Black',
    licensePlate: 'GCH001',
    mileage: 14000,
    pricePerDay: 82,
    location: 'Muharraq',
    features: ['Quadra-Drive 4WD', 'McIntosh Audio', 'Night Vision', 'Air Suspension', 'Third Row'],
    description: 'Premium SUV blending luxury refinement with serious off-road credentials.',
    images: ['https://i.pinimg.com/736x/1d/d7/31/1dd7310e499116b06309d829afc5b261.jpg']
  },

  // Chevrolet Models
  {
    make: 'Chevrolet',
    model: 'Malibu',
    year: 2023,
    category: 'Mid-size',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 4,
    color: 'Silver',
    licensePlate: 'MAL001',
    mileage: 15000,
    pricePerDay: 44,
    location: 'Sitra',
    features: ['Teen Driver Technology', 'Wireless Charging', 'Bose Audio', 'Safety Assist Package'],
    description: 'Comfortable mid-size sedan with spacious interior and modern technology.',
    images: ['https://i.pinimg.com/736x/a1/6b/39/a16b39dbb5d56214829e9325bc69a61e.jpg']
  },
  {
    make: 'Chevrolet',
    model: 'Suburban',
    year: 2022,
    category: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 8,
    doors: 5,
    color: 'Black',
    licensePlate: 'SUB001',
    mileage: 22000,
    pricePerDay: 95,
    location: 'Hamad Town',
    features: ['4WD', 'Maximum Towing', 'Rear Entertainment', 'Power Folding Seats', 'Adaptive Cruise', 'Third Row'],
    description: 'Full-size SUV offering maximum space, capability, and versatility for large groups.',
    images: ['https://i.pinimg.com/1200x/0e/4a/a8/0e4aa8e946f32bd7c60d8be2c4fc4e3c.jpg']
  },

  // Tesla Models
  {
    make: 'Tesla',
    model: 'Model S',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Electric',
    seats: 5,
    doors: 4,
    color: 'Red',
    licensePlate: 'TESSR1',
    mileage: 9000,
    pricePerDay: 100,
    location: 'Isa Town',
    features: ['Tri-Motor AWD', '17" Touchscreen', 'Autopilot', 'Ludicrous Mode', '400+ Mile Range'],
    description: 'High-performance luxury electric sedan with cutting-edge technology and acceleration.',
    images: ['https://i.pinimg.com/736x/b1/ca/56/b1ca566a06e2273d601c3600af1a168a.jpg']
  },
  {
    make: 'Tesla',
    model: 'Model X',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Electric',
    seats: 6,
    doors: 5,
    color: 'White',
    licensePlate: 'TESXW1',
    mileage: 11000,
    pricePerDay: 110,
    location: 'Manama',
    features: ['Falcon Wing Doors', 'Tri-Motor AWD', 'Autopilot', '22-Speaker Audio', 'Glass Roof', 'Air Suspension'],
    description: 'Revolutionary electric SUV with falcon-wing doors and exceptional performance.',
    images: ['https://i.pinimg.com/736x/b6/92/67/b692672157887e6cf2d045ec12c2209f.jpg']
  },

  // Porsche Models
  {
    make: 'Porsche',
    model: 'Cayenne',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    doors: 5,
    color: 'Black',
    licensePlate: 'POR001',
    mileage: 8000,
    pricePerDay: 120,
    location: 'Riffa',
    features: ['Sport Chrono Package', 'Air Suspension', 'Bose Surround Sound', 'Sport Exhaust'],
    description: 'Sports SUV delivering thrilling performance with luxury refinement and practicality.',
    images: ['https://i.pinimg.com/1200x/40/89/7e/40897e7cadcd73097e0072b6959d246f.jpg']
  },

  // Range Rover
  {
    make: 'Land Rover',
    model: 'Range Rover Sport',
    year: 2023,
    category: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 7,
    doors: 5,
    color: 'Gray',
    licensePlate: 'RRS001',
    mileage: 10000,
    pricePerDay: 115,
    location: 'Muharraq',
    features: ['Terrain Response 2', 'Meridian Audio', 'Adaptive Dynamics', 'Wade Sensing', 'Pivi Pro'],
    description: 'Luxury performance SUV combining British elegance with exceptional off-road prowess.',
    images: ['https://i.pinimg.com/1200x/b8/f8/37/b8f837bb2ca692e0c5ce6e35c50d41eb.jpg']
  },

  // Vans
  {
    make: 'Mercedes-Benz',
    model: 'Sprinter',
    year: 2023,
    category: 'Van',
    transmission: 'Automatic',
    fuelType: 'Diesel',
    seats: 12,
    doors: 4,
    color: 'White',
    licensePlate: 'SPR001',
    mileage: 20000,
    pricePerDay: 85,
    location: 'Sitra',
    features: ['High Roof', 'MBUX System', 'Active Brake Assist', 'Climate Control', 'LED Lighting', 'Rear AC'],
    description: 'Premium passenger van offering exceptional comfort and space for large groups.',
    images: ['https://i.pinimg.com/1200x/6e/48/ca/6e48ca554c035ef1ceae28b5eb218599.jpg']
  },
  {
    make: 'Mercedes-Benz',
    model: 'senzati jet class',
    year: 2023,
    category: 'Van',
    transmission: 'Automatic',
    fuelType: 'Diesel',
    seats: 7,
    doors: 4,
    color: 'Silver',
    licensePlate: 'HIA001',
    mileage: 18000,
    pricePerDay: 70,
    location: 'Hamad Town',
    features: ['Sliding Doors', 'Rear AC', 'USB Charging Ports', 'Safety Sense', 'Comfortable Seating', 'Bluetooth'],
    description: 'Reliable and spacious passenger van perfect for group tours and family gatherings.',
    images: ['https://i.pinimg.com/1200x/36/10/79/36107933a136e482f5f4b856126d26ef.jpg']
  }
];

// Sample admin user
const adminUser = {
  firstName: 'Admin',
  lastName: 'User',
  email: 'admin@carrental.bh',
  password: 'admin123',
  phone: '+97312345678',
  licenseNumber: 'ADMIN001',
  dateOfBirth: new Date('1990-01-01'),
  role: 'admin'
};

async function seedDatabase() {
  try {
    // Clear existing data
    await Car.deleteMany({});
    await User.deleteMany({});
    
    console.log('Cleared existing data');
    
    // Insert sample cars
    await Car.insertMany(sampleCars);
    console.log(`Inserted ${sampleCars.length} cars into the database`);
    
    // Insert admin user
    const admin = new User(adminUser);
    await admin.save();
    console.log('Created admin user');
    
    console.log('Database seeded successfully!');
    console.log('Admin credentials: admin@carrental.bh / admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();