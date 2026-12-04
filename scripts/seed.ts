import 'dotenv/config';
import { getDb } from '../src/server/mongodb';
import { hashPassword } from '../src/server/auth';

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running npm run seed');
  }
  if (adminPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters');
  }

  const db = await getDb();

  await Promise.all([
    db.collection('products').createIndex({ slug: 1 }, { unique: true }),
    db.collection('categories').createIndex({ slug: 1 }, { unique: true }),
    db.collection('admin_users').createIndex({ email: 1 }, { unique: true }),
    db.collection('newsletter_subscribers').createIndex({ email: 1 }, { unique: true }),
  ]);

  await db.collection('admin_users').updateOne(
    { email: adminEmail },
    {
      $set: {
        email: adminEmail,
        passwordHash: await hashPassword(adminPassword),
        passwordChangedAt: new Date(),
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  const content = db.collection<any>('content');
  const defaults: Record<string, Record<string, unknown>> = {
    homepage_hero: {
      badge: 'Handmade with Love',
      heading: 'Handcrafted {{Warmth}} for Your Home',
      subheading: 'Discover our curated collection of soft, sustainable crochet pieces made one stitch at a time.',
      primaryCta: 'Shop the Collection',
    },
    homepage_sustainability: {
      heading: 'Every stitch tells a story of sustainability and care.',
      feature1_title: 'Organic Fibers',
      feature1_description: 'We source natural yarns and sustainable blends for ultimate softness.',
      feature2_title: 'Hand-Stitched Care',
      feature2_description: 'Each piece is meticulously crafted by hand, making every item unique.',
      feature3_title: 'Eco-Conscious Shipping',
      feature3_description: 'Beautifully packaged in plastic-free, compostable mailers.',
    },
    homepage_newsletter: {
      heading: 'Join our cozy circle',
      subheading: 'Stay updated on our latest collections, shop updates, and drops.',
      cta: 'Sign Me Up',
      showNewsletter: true,
    },
    care_guide: {
      title: 'Care Guide',
      content: 'Care instructions will be available here soon. Please check back later!',
    },
    footer: {
      description: 'Bringing warmth and comfort to your home with handcrafted, sustainable crochet goods. Each stitch is made with love.',
      address: '123 Fiber Avenue<br/>Chatham, Ontario N7L2V3',
      email: 'hello@crochelights.com',
    },
  };

  await Promise.all(
    Object.entries(defaults).map(([id, value]) =>
      content.updateOne(
        { _id: id },
        { $set: { ...value, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
        { upsert: true }
      )
    )
  );

  await db.collection<any>('settings').updateOne(
    { _id: 'contact' },
    {
      $set: { whatsappNumber: process.env.SEED_WHATSAPP_NUMBER || '', updatedAt: new Date() },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  console.log(`Seed complete. Admin user ready: ${adminEmail}`);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
