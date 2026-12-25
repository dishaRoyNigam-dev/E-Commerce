import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { slugify } from '../utils/slugify.js';

const seed = async () => {
  await connectDB();

  // Admin
  let admin = await User.findOne({ email: 'admin@shop.com' });
  if (!admin) {
    admin = await User.create({
      name: 'Store Admin',
      email: 'admin@shop.com',
      password: 'Admin@123',
      role: 'admin',
    });
    console.log('✅ Admin: admin@shop.com / Admin@123');
  } else {
    console.log('⚠️  Admin exists');
  }

  // Categories
  const catNames = [
    { name: 'Electronics', description: 'Gadgets & devices' },
    { name: 'Clothing', description: 'Apparel & fashion' },
    { name: 'Books', description: 'Books & stationery' },
  ];
  const cats = {};
  for (const c of catNames) {
    let cat = await Category.findOne({ name: c.name });
    if (!cat) cat = await Category.create({ ...c, slug: slugify(c.name) });
    cats[c.name] = cat;
  }
  console.log('✅ Categories:', Object.keys(cats).join(', '));

  // Sample products
  const samples = [
    {
      name: 'Wireless Headphones Pro',
      description: 'Premium over-ear wireless headphones with noise cancellation and 30-hour battery.',
      price: 4999,
      compareAtPrice: 6999,
      stock: 25,
      category: 'Electronics',
      image: 'https://picsum.photos/seed/headphones/600/600',
    },
    {
      name: 'Smartphone 128GB',
      description: 'Flagship smartphone with AMOLED display, triple camera and 5G support.',
      price: 25999,
      compareAtPrice: 29999,
      stock: 15,
      category: 'Electronics',
      image: 'https://picsum.photos/seed/phone/600/600',
    },
    {
      name: 'Cotton T-Shirt (Unisex)',
      description: 'Premium cotton t-shirt, breathable and comfortable. Available in multiple colors.',
      price: 699,
      compareAtPrice: 999,
      stock: 100,
      category: 'Clothing',
      image: 'https://picsum.photos/seed/tshirt/600/600',
    },
    {
      name: 'Denim Jacket',
      description: 'Classic denim jacket with modern fit. Perfect for every season.',
      price: 2499,
      stock: 40,
      category: 'Clothing',
      image: 'https://picsum.photos/seed/jacket/600/600',
    },
    {
      name: 'Clean Code — Book',
      description: 'A handbook of agile software craftsmanship. Timeless advice for developers.',
      price: 899,
      compareAtPrice: 1299,
      stock: 30,
      category: 'Books',
      image: 'https://picsum.photos/seed/book/600/600',
    },
  ];

  for (const s of samples) {
    const exists = await Product.findOne({ name: s.name });
    if (exists) continue;
    await Product.create({
      name: s.name,
      slug: slugify(s.name),
      description: s.description,
      price: s.price,
      compareAtPrice: s.compareAtPrice,
      categoryId: cats[s.category]._id,
      stock: s.stock,
      images: [{ url: s.image }],
      createdBy: admin._id,
    });
  }
  console.log(`✅ Seeded ${samples.length} sample products`);

  await mongoose.disconnect();
  console.log('\n🎉 Seed complete');
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});