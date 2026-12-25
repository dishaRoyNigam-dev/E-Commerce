import mongoose from 'mongoose';
import connectDB from '../config/db.js';

const run = async () => {
  await connectDB();

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  console.log('📚 Collections:', collections.map((c) => c.name));

  // Drop products collection entirely (fresh start — no data yet)
  const productsExists = collections.some((c) => c.name === 'products');
  if (productsExists) {
    await db.collection('products').drop();
    console.log('✅ Dropped products collection (including stale sku_1 index)');
  } else {
    console.log('⚠️  products collection not found — nothing to drop');
  }

  // Also clean test database if MONGO_URI pointed there earlier
  // (optional — only runs if `test` db exists separately)
  try {
    const testDb = mongoose.connection.client.db('test');
    const testProducts = await testDb.listCollections({ name: 'products' }).toArray();
    if (testProducts.length > 0) {
      await testDb.collection('products').drop();
      console.log('✅ Dropped test.products collection');
    }
  } catch {
    // ignore if can't access test db
  }

  await mongoose.disconnect();
  console.log('🎉 Done. Now run: npm run seed');
};

run().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});