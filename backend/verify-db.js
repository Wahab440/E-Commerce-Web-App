const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

async function verifyDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to Atlas successfully!\n');

    const productCount = await Product.countDocuments();
    console.log(`✓ Total products in database: ${productCount}`);

    if (productCount > 0) {
      const products = await Product.find().limit(3);
      console.log('\n📦 Sample products:');
      products.forEach((p, i) => {
        console.log(`  ${i + 1}. ${p.name} - $${p.price}`);
      });
    }

    console.log('\n✅ Database verified successfully!');
    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

verifyDatabase();
