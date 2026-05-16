import 'dotenv/config';
import { db, genres, channels, tags, series, videos, videoGenres, videoTags, seriesGenres } from './index.js';

async function seed() {
  console.log('Seeding database...');

  // Genres
  const genreRows = await db.insert(genres).values([
    { name: 'Tình cảm', slug: 'tinh-cam', color: '#ec4899', icon: 'heart', sortOrder: 1 },
    { name: 'Kinh dị', slug: 'kinh-di', color: '#7c3aed', icon: 'skull', sortOrder: 2 },
    { name: 'Hài hước', slug: 'hai-huoc', color: '#f59e0b', icon: 'laugh', sortOrder: 3 },
    { name: 'Cổ trang', slug: 'co-trang', color: '#10b981', icon: 'scroll', sortOrder: 4 },
    { name: 'Hành động', slug: 'hanh-dong', color: '#ef4444', icon: 'zap', sortOrder: 5 },
    { name: 'Trinh thám', slug: 'trinh-tham', color: '#3b82f6', icon: 'search', sortOrder: 6 },
  ]).$returningId();

  // Channels
  const [channel1] = await db.insert(channels).values([
    { name: 'Truyện Audio', slug: 'truyen-audio', youtubeChannelUrl: 'https://youtube.com/@truyenaudio', description: 'Kênh truyện audio hàng đầu Việt Nam' },
    { name: 'Đọc Truyện Đêm Khuya', slug: 'doc-truyen-dem-khuya', youtubeChannelUrl: 'https://youtube.com/@doctruyendemkhuya', description: 'Truyện ngắn đọc đêm khuya' },
  ]).$returningId();

  // Tags
  const tagRows = await db.insert(tags).values([
    { name: 'romance', slug: 'romance' },
    { name: 'horror', slug: 'horror' },
    { name: 'comedy', slug: 'comedy' },
    { name: 'drama', slug: 'drama' },
    { name: 'short', slug: 'short' },
  ]).$returningId();

  // Series
  const [series1] = await db.insert(series).values([
    {
      title: 'Yêu Nhầm Người',
      slug: 'yeu-nham-nguoi',
      description: 'Câu chuyện tình yêu đầy nước mắt về hai người trẻ...',
      thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
      status: 'ongoing',
    },
  ]).$returningId();

  // Videos
  const videoRows = await db.insert(videos).values([
    {
      title: 'Yêu Nhầm Người - Tập 1: Cuộc Gặp Gỡ Định Mệnh',
      slug: 'yeu-nham-nguoi-tap-1',
      youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      youtubeId: 'dQw4w9WgXcQ',
      thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
      description: 'Tập 1 của bộ truyện Yêu Nhầm Người - cuộc gặp gỡ định mệnh giữa hai nhân vật chính.',
      type: 'series',
      seriesId: series1.id,
      seriesOrder: 1,
      channelId: channel1.id,
      status: 'published',
      publishedAt: new Date(),
    },
    {
      title: 'Yêu Nhầm Người - Tập 2: Hiểu Lầm',
      slug: 'yeu-nham-nguoi-tap-2',
      youtubeUrl: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
      youtubeId: '9bZkp7q19f0',
      thumbnailUrl: 'https://img.youtube.com/vi/9bZkp7q19f0/maxresdefault.jpg',
      description: 'Tập 2 - những hiểu lầm bắt đầu xuất hiện trong mối tình của họ.',
      type: 'series',
      seriesId: series1.id,
      seriesOrder: 2,
      channelId: channel1.id,
      status: 'published',
      publishedAt: new Date(),
    },
    {
      title: 'Căn Phòng Bí Ẩn - Truyện Kinh Dị',
      slug: 'can-phong-bi-an',
      youtubeUrl: 'https://www.youtube.com/watch?v=kXYiU_JCYtU',
      youtubeId: 'kXYiU_JCYtU',
      thumbnailUrl: 'https://img.youtube.com/vi/kXYiU_JCYtU/maxresdefault.jpg',
      description: 'Một câu chuyện kinh dị về căn phòng bí ẩn không ai dám bước vào.',
      type: 'single',
      channelId: channel1.id,
      status: 'published',
      publishedAt: new Date(),
    },
  ]).$returningId();

  // Video genres
  await db.insert(videoGenres).values([
    { videoId: videoRows[0].id, genreId: genreRows[0].id },
    { videoId: videoRows[1].id, genreId: genreRows[0].id },
    { videoId: videoRows[2].id, genreId: genreRows[1].id },
  ]);

  // Series genres
  await db.insert(seriesGenres).values([
    { seriesId: series1.id, genreId: genreRows[0].id },
  ]);

  // Video tags
  await db.insert(videoTags).values([
    { videoId: videoRows[0].id, tagId: tagRows[0].id },
    { videoId: videoRows[2].id, tagId: tagRows[1].id },
  ]);

  console.log('Seed complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
