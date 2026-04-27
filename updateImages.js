const mongoose = require('mongoose');
const Car = require('./models/Car');

async function updateCarImages() {
  try {
    await mongoose.connect('mongodb://localhost:27017/rental-car-app');
    console.log('Connected to MongoDB');
    
    // Updated image URLs for each car - more specific and working URLs
    const carImageUpdates = [
      {
        make: 'Toyota',
        model: 'Corolla',
        newImage: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Toyota',
        model: 'Camry',
        newImage: 'https://images.unsplash.com/photo-1549399505-7e1bfeaf0842?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Toyota',
        model: 'Prius',
        newImage: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Toyota',
        model: 'RAV4',
        newImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Honda',
        model: 'Civic',
        newImage: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Honda',
        model: 'Accord',
        newImage: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Honda',
        model: 'CR-V',
        newImage: 'https://images.unsplash.com/photo-1544829099-b9a0c5303bea?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Nissan',
        model: 'Altima',
        newImage: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Nissan',
        model: 'Patrol',
        newImage: 'https://images.unsplash.com/photo-1580414050151-d9de0bca448c?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'BMW',
        model: '320i',
        newImage: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'BMW',
        model: 'X5',
        newImage: 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Mercedes-Benz',
        model: 'C-Class',
        newImage: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Mercedes-Benz',
        model: 'GLE',
        newImage: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Ford',
        model: 'Explorer',
        newImage: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Ford',
        model: 'Mustang',
        newImage: 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Hyundai',
        model: 'Elantra',
        newImage: 'https://images.unsplash.com/photo-1593941707882-a5bac6861d75?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Hyundai',
        model: 'Tucson',
        newImage: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Kia',
        model: 'Optima',
        newImage: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Kia',
        model: 'Sorento',
        newImage: 'https://images.unsplash.com/photo-1519641491739-e726f6a22d2e?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Tesla',
        model: 'Model 3',
        newImage: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Tesla',
        model: 'Model Y',
        newImage: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Audi',
        model: 'A4',
        newImage: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Lexus',
        model: 'ES',
        newImage: 'https://images.unsplash.com/photo-1571607388263-1044f9ea01dd?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Chevrolet',
        model: 'Tahoe',
        newImage: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&h=600&fit=crop&auto=format'
      },
      {
        make: 'Ford',
        model: 'Transit',
        newImage: 'https://images.unsplash.com/photo-1544952503-7ad532ebbddf?w=800&h=600&fit=crop&auto=format'
      }
    ];

    console.log('Updating car images...');
    
    for (const update of carImageUpdates) {
      const result = await Car.updateOne(
        { make: update.make, model: update.model },
        { $set: { images: [update.newImage] } }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✅ Updated ${update.make} ${update.model}`);
      } else {
        console.log(`⚠️  Could not find ${update.make} ${update.model}`);
      }
    }
    
    console.log('\nAll car images updated successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('Error updating images:', error);
    process.exit(1);
  }
}

updateCarImages();