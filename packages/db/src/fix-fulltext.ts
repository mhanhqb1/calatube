/**
 * Creates FULLTEXT indexes on videos and series tables.
 * Run: pnpm --filter @calatube/db fix:fulltext
 */
import mysql from 'mysql2/promise';

const pool = mysql.createPool(process.env.DATABASE_URL!);
const conn = await pool.getConnection();

try {
  // Check existing
  const [vidIdx] = await conn.execute("SHOW INDEX FROM videos WHERE Index_type = 'FULLTEXT'") as any[];
  const [serIdx] = await conn.execute("SHOW INDEX FROM series WHERE Index_type = 'FULLTEXT'") as any[];

  if (vidIdx.length === 0) {
    await conn.execute('ALTER TABLE videos ADD FULLTEXT idx_videos_fts (title, description)');
    console.log('✓ Created FULLTEXT index on videos(title, description)');
  } else {
    console.log('· FULLTEXT index on videos already exists');
  }

  if (serIdx.length === 0) {
    await conn.execute('ALTER TABLE series ADD FULLTEXT idx_series_fts (title, description)');
    console.log('✓ Created FULLTEXT index on series(title, description)');
  } else {
    console.log('· FULLTEXT index on series already exists');
  }

  console.log('\nDone.');
} finally {
  conn.release();
  await pool.end();
}
