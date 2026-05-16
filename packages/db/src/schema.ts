import {
  mysqlTable, int, varchar, text,
  timestamp, primaryKey, check, index,
} from 'drizzle-orm/mysql-core';
import { sql } from 'drizzle-orm';

// ─── genres ─────────────────────────────────────────────────────────────────
export const genres = mysqlTable('genres', {
  id:          int('id').autoincrement().primaryKey(),
  name:        varchar('name', { length: 100 }).notNull(),
  slug:        varchar('slug', { length: 100 }).notNull().unique(),
  description: text('description'),
  color:       varchar('color', { length: 7 }),
  icon:        varchar('icon', { length: 50 }),
  sortOrder:   int('sort_order').notNull().default(0),
  createdAt:   timestamp('created_at').notNull().defaultNow(),
});

// ─── channels ────────────────────────────────────────────────────────────────
export const channels = mysqlTable('channels', {
  id:                int('id').autoincrement().primaryKey(),
  name:              varchar('name', { length: 255 }).notNull(),
  slug:              varchar('slug', { length: 255 }).notNull().unique(),
  youtubeChannelId:  varchar('youtube_channel_id', { length: 100 }).unique(),
  youtubeChannelUrl: varchar('youtube_channel_url', { length: 500 }),
  avatarUrl:         varchar('avatar_url', { length: 500 }),
  description:       text('description'),
  createdAt:         timestamp('created_at').notNull().defaultNow(),
});

// ─── tags ────────────────────────────────────────────────────────────────────
export const tags = mysqlTable('tags', {
  id:        int('id').autoincrement().primaryKey(),
  name:      varchar('name', { length: 100 }).notNull().unique(),
  slug:      varchar('slug', { length: 100 }).notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// ─── series ──────────────────────────────────────────────────────────────────
export const series = mysqlTable('series', {
  id:            int('id').autoincrement().primaryKey(),
  title:         varchar('title', { length: 500 }).notNull(),
  slug:          varchar('slug', { length: 500 }).notNull().unique(),
  description:   text('description'),
  thumbnailUrl:  varchar('thumbnail_url', { length: 500 }),
  status:        varchar('status', { length: 20 }).notNull().default('ongoing'),
  totalEpisodes: int('total_episodes').notNull().default(0),
  createdAt:     timestamp('created_at').notNull().defaultNow(),
  updatedAt:     timestamp('updated_at').notNull().defaultNow(),
});

// ─── videos ──────────────────────────────────────────────────────────────────
export const videos = mysqlTable(
  'videos',
  {
    id:           int('id').autoincrement().primaryKey(),
    title:        varchar('title', { length: 500 }).notNull(),
    slug:         varchar('slug', { length: 500 }).notNull().unique(),
    youtubeUrl:   varchar('youtube_url', { length: 500 }).notNull(),
    youtubeId:    varchar('youtube_id', { length: 50 }).notNull().unique(),
    thumbnailUrl: varchar('thumbnail_url', { length: 500 }),
    description:  text('description'),
    duration:     int('duration'),
    viewCount:    int('view_count').notNull().default(0),
    type:         varchar('type', { length: 10 }).notNull().default('single'),
    seriesId:     int('series_id').references(() => series.id, { onDelete: 'set null' }),
    seriesOrder:  int('series_order'),
    channelId:    int('channel_id').references(() => channels.id, { onDelete: 'set null' }),
    status:       varchar('status', { length: 20 }).notNull().default('draft'),
    publishedAt:  timestamp('published_at'),
    createdAt:    timestamp('created_at').notNull().defaultNow(),
    updatedAt:    timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    check('chk_series_consistency', sql`
      (${t.type} = 'series' AND ${t.seriesId} IS NOT NULL AND ${t.seriesOrder} IS NOT NULL)
      OR
      (${t.type} = 'single' AND ${t.seriesId} IS NULL AND ${t.seriesOrder} IS NULL)
    `),
    index('idx_videos_status').on(t.status),
    index('idx_videos_type').on(t.type),
    index('idx_videos_series_id').on(t.seriesId),
    index('idx_videos_channel_id').on(t.channelId),
    index('idx_videos_published_at').on(t.publishedAt),
    index('idx_videos_view_count').on(t.viewCount),
  ]
);

// ─── junction tables ──────────────────────────────────────────────────────────
export const videoGenres = mysqlTable('video_genres', {
  videoId:  int('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  genreId:  int('genre_id').notNull().references(() => genres.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.videoId, t.genreId] })]);

export const videoTags = mysqlTable('video_tags', {
  videoId: int('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  tagId:   int('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.videoId, t.tagId] })]);

export const seriesGenres = mysqlTable('series_genres', {
  seriesId: int('series_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  genreId:  int('genre_id').notNull().references(() => genres.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.seriesId, t.genreId] })]);

export const seriesTags = mysqlTable('series_tags', {
  seriesId: int('series_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  tagId:    int('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.seriesId, t.tagId] })]);

// ─── Phase 2: user tables ────────────────────────────────────────────────────

export const users = mysqlTable('users', {
  id:           int('id').autoincrement().primaryKey(),
  email:        varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }),
  username:     varchar('username', { length: 100 }).notNull().unique(),
  avatarUrl:    varchar('avatar_url', { length: 500 }),
  role:         varchar('role', { length: 20 }).notNull().default('user'),
  createdAt:    timestamp('created_at').notNull().defaultNow(),
  updatedAt:    timestamp('updated_at').notNull().defaultNow(),
});

export const refreshTokens = mysqlTable('refresh_tokens', {
  id:        int('id').autoincrement().primaryKey(),
  userId:    int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token:     varchar('token', { length: 255 }).notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [index('idx_refresh_tokens_user').on(t.userId)]);

export const userFavorites = mysqlTable('user_favorites', {
  userId:    int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  videoId:   int('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.videoId] })]);

export const watchHistory = mysqlTable('watch_history', {
  userId:    int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  videoId:   int('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  watchedAt: timestamp('watched_at').notNull().defaultNow(),
}, (t) => [
  primaryKey({ columns: [t.userId, t.videoId] }),
  index('idx_watch_history_user').on(t.userId, t.watchedAt),
]);

export const seriesFollows = mysqlTable('series_follows', {
  userId:    int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  seriesId:  int('series_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.seriesId] })]);

export const comments = mysqlTable('comments', {
  id:        int('id').autoincrement().primaryKey(),
  userId:    int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  videoId:   int('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  content:   text('content').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (t) => [index('idx_comments_video').on(t.videoId)]);
