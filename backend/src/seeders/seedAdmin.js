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

  // Fashion & Lifestyle Categories
  const catNames = [
    { name: 'Jewellery', description: 'Statement earrings, layered necklaces & sculpted cuffs' },
    { name: 'Shoes', description: 'Everyday sneakers, loafers & chic flats' },
    { name: 'Heels', description: 'Strappy stilettos, block heels & party mules' },
    { name: 'Skirts', description: 'Satin midi skirts, pleated minis & tailored silhouettes' },
    { name: 'Short Dresses', description: 'Mini dresses, bodycon silhouettes & evening edits' },
    { name: 'Shirts', description: 'Pinstripe fitted shirts, flared sleeves & crisp poplin' },
    { name: 'Topwear', description: 'Off-shoulder tops, corsets & ribbed essentials' },
    { name: 'Coord Sets', description: 'Matching two-piece sets for effortless styling' },
    { name: 'Jackets', description: 'Faux leather trenches, blazers & cropped layers' },
    { name: 'Sweatshirts', description: 'Oversized fleece & graphic streetwear' },
    { name: 'Bottoms', description: 'Tailored trousers, wide-leg pants & denim' },
    { name: 'Ethnic', description: 'Modern festive & Indo-western silhouettes' },
  ];

  const cats = {};
  for (const c of catNames) {
    let cat = await Category.findOne({ name: c.name });
    if (!cat) cat = await Category.create({ ...c, slug: slugify(c.name) });
    cats[c.name] = cat;
  }
  console.log('✅ Categories:', Object.keys(cats).join(', '));

  // Sample fashion products
  const samples = [
    {
      name: 'Sunburst Sculpted Gold Statement Earrings',
      description: '18k gold-plated sculptural sunburst earrings designed to frame the face with editorial warmth.',
      price: 549,
      compareAtPrice: 1299,
      stock: 35,
      category: 'Jewellery',
      image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Layered Herringbone & Pearl Choker Set',
      description: 'Delicate gold herringbone chain paired with baroque freshwater pearl drop pendant.',
      price: 599,
      compareAtPrice: 1499,
      stock: 28,
      category: 'Jewellery',
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Strappy Metallic Stiletto Heels in Champagne',
      description: 'Square-toe strappy heels with cushioned insole and 3.5-inch sculpted stiletto heel.',
      price: 1499,
      compareAtPrice: 2999,
      stock: 20,
      category: 'Heels',
      image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Pointed-Toe Slingback Kitten Heels in Noir',
      description: 'Sleek patent slingback heels with minimalist buckle detail for day-to-night polish.',
      price: 1299,
      compareAtPrice: 2499,
      stock: 24,
      category: 'Heels',
      image: 'https://images.unsplash.com/photo-1515347619252-60a4bf4fff4f?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Minimalist Platform Leather Sneakers',
      description: 'Clean-line off-white court sneakers with tonal stitching and ultra-lightweight sole.',
      price: 1699,
      compareAtPrice: 3299,
      stock: 30,
      category: 'Shoes',
      image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Bias-Cut Satin Midi Skirt in Espresso',
      description: 'Fluid high-waisted satin midi skirt with subtle side slit and invisible zip closure.',
      price: 899,
      compareAtPrice: 1999,
      stock: 40,
      category: 'Skirts',
      image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Ruched Satin Mini Short Dress in Burgundy',
      description: 'Figure-skimming ruched mini dress with cowl neckline and delicate adjustable straps.',
      price: 999,
      compareAtPrice: 2499,
      stock: 32,
      category: 'Short Dresses',
      image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Stippled Stripes Flared Sleeves Shirt in Red',
      description: 'Tailored stretch-cotton ribbed shirt with elongated flared cuffs and structured collar.',
      price: 699,
      compareAtPrice: 1699,
      stock: 50,
      category: 'Shirts',
      image: 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Pinstripes Flared Sleeves Shirt in Black',
      description: 'Sharp charcoal pinstripe fitted shirt with button-down front and flared cuffs.',
      price: 699,
      compareAtPrice: 1699,
      stock: 45,
      category: 'Shirts',
      image: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Off-Shoulder Sculpted Knit Top in Noir',
      description: 'Soft-touch ribbed modal off-shoulder top with folded neckline.',
      price: 549,
      compareAtPrice: 1299,
      stock: 60,
      category: 'Topwear',
      image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Cropped Faux Leather Moto Jacket',
      description: 'Supple matte faux-leather jacket with silver hardware and tailored cropped hem.',
      price: 1899,
      compareAtPrice: 3999,
      stock: 22,
      category: 'Jackets',
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Tailored High-Waist Wide-Leg Trousers',
      description: 'Pleated front wide-leg trousers in fluid suiting fabric for effortless drape.',
      price: 949,
      compareAtPrice: 2199,
      stock: 38,
      category: 'Bottoms',
      image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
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
      ratingsAvg: 4.8,
      ratingsCount: 24,
      createdBy: admin._id,
    });
  }
  console.log(`✅ Seeded ${samples.length} fashion products`);

  await mongoose.disconnect();
  console.log('\n🎉 Seed complete');
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
