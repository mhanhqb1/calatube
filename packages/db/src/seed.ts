import 'dotenv/config';
import { db } from './db.js';
import { genres, channels } from './schema.js';

async function seed() {
  console.log('Seeding database...');

  await db.insert(genres).values([
    { name: 'Tình cảm',   slug: 'tinh-cam',   color: '#ec4899', icon: 'heart',   sortOrder: 1 },
    { name: 'Kinh dị',    slug: 'kinh-di',    color: '#7c3aed', icon: 'skull',   sortOrder: 2 },
    { name: 'Cổ trang',   slug: 'co-trang',   color: '#f59e0b', icon: 'crown',   sortOrder: 3 },
    { name: 'Hài hước',   slug: 'hai-huoc',   color: '#10b981', icon: 'smile',   sortOrder: 4 },
    { name: 'Trinh thám', slug: 'trinh-tham', color: '#3b82f6', icon: 'search',  sortOrder: 5 },
    { name: 'Hành động',  slug: 'hanh-dong',  color: '#ef4444', icon: 'zap',     sortOrder: 6 },
    { name: 'Gia đình',   slug: 'gia-dinh',   color: '#8b5cf6', icon: 'home',    sortOrder: 7 },
    { name: 'Tâm lý',     slug: 'tam-ly',     color: '#06b6d4', icon: 'brain',   sortOrder: 8 },
  ]).onConflictDoNothing();

  console.log('Seed completed.');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
