const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const products = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Premium over-ear headphones with active noise cancellation and 30h battery life.',
    price: 199.99,
    category: 'Electronics',
    imageUrl: 'https://picsum.photos/seed/headphones/400/300',
    stock: 50,
    rating: 4.5
  },
  {
    name: 'Smart LED TV 55-inch',
    description: '4K UHD Smart TV with HDR and streaming apps built-in.',
    price: 599.99,
    category: 'Electronics',
    imageUrl: 'https://picsum.photos/seed/tv/400/300',
    stock: 20,
    rating: 4.2
  },
  {
    name: 'Men\'s Casual Jacket',
    description: 'Stylish waterproof jacket for everyday wear.',
    price: 79.99,
    category: 'Clothing',
    imageUrl: 'https://picsum.photos/seed/jacket/400/300',
    stock: 100,
    rating: 4.0
  },
  {
    name: 'Women\'s Running Shoes',
    description: 'Lightweight running shoes with breathable upper.',
    price: 89.99,
    category: 'Clothing',
    imageUrl: 'https://picsum.photos/seed/shoes/400/300',
    stock: 80,
    rating: 4.3
  },
  {
    name: 'Bestselling Novel: The Journey Home',
    description: 'A gripping tale of love and discovery.',
    price: 14.99,
    category: 'Books',
    imageUrl: 'https://picsum.photos/seed/book/400/300',
    stock: 200,
    rating: 4.7
  },
  {
    name: 'Ceramic Dinnerware Set (16 pcs)',
    description: 'Modern dinnerware set, dishwasher safe.',
    price: 59.99,
    category: 'Home',
    imageUrl: 'https://picsum.photos/seed/dinnerware/400/300',
    stock: 60,
    rating: 4.1
  },
  {
    name: 'Yoga Mat Pro',
    description: 'Non-slip yoga mat with extra cushioning.',
    price: 29.99,
    category: 'Sports',
    imageUrl: 'https://picsum.photos/seed/yogamat/400/300',
    stock: 150,
    rating: 4.4
  },
  {
    name: 'Blender 700W',
    description: 'High-speed blender for smoothies and sauces.',
    price: 49.99,
    category: 'Home',
    imageUrl: 'https://picsum.photos/seed/blender/400/300',
    stock: 40,
    rating: 4.0
  },
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic mouse with adjustable DPI.',
    price: 24.99,
    category: 'Electronics',
    imageUrl: 'https://picsum.photos/seed/mouse/400/300',
    stock: 300,
    rating: 4.2
  },
  {
    name: 'Stainless Steel Water Bottle 1L',
    description: 'Keeps drinks cold for 24 hours.',
    price: 19.99,
    category: 'Sports',
    imageUrl: 'https://picsum.photos/seed/bottle/400/300',
    stock: 250,
    rating: 4.6
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(products);

    // Create sample admin user if not exists
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(adminPassword, salt);
      admin = new User({ name: 'Admin', email: adminEmail, password: hashed, role: 'admin' });
      await admin.save();
      console.log(`Admin user created: ${adminEmail} / ${adminPassword}`);
    } else {
      console.log('Admin user already exists:', adminEmail);
    }

    console.log('Seeding complete');
    await mongoose.disconnect();
  } catch (err) {
    console.error('Seeding error', err);
    process.exit(1);
  }
}

seed();
