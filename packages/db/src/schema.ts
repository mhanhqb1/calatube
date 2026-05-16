import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  timestamptz,
  primaryKey,
  check,
  index,
  boolean,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// ───────────────────────────────────────────────
// genres
// ───────────────────────────────────────────────
export const genres = pgTable('genres', {
  id:          serial('id').primaryKey(),
  name:        varchar('name', { length: 100 }).notNull(),
  slug:        varchar('slug', { length: 100 }).notNull().unique(),
  description: text('description'),
  color:       varchar('color', { length: 7 }),
  icon:        varchar('icon', { length: 50 }),
  sortOrder:   integer('sort_order').notNull().default(0),
  createdAt:   timestamptz('created_at').notNull().defaultNow(),
});

// ───────────────────────────────────────────────
// channels
// ───────────────────────────────────────────────
export const channels = pgTable('channels', {
  id:               serial('id').primaryKey(),
  name:             varchar('name', { length: 255 }).notNull(),
  slug:             varchar('slug', { length: 255 }).notNull().unique(),
  youtubeChannelId: varchar('youtube_channel_id', { length: 100 }).unique(),
  youtubeChannelUrl: varchar('youtube_channel_url', { length: 500 }),
  avatarUrl:        varchar('avatar_url', { length: 500 }),
  description:      text('description'),
  createdAt:        timestamptz('created_at').notNull().defaultNow(),
});

// ───────────────────────────────────────────────
// tags
// ───────────────────────────────────────────────
export const tags = pgTable('tags', {
  id:        serial('id').primaryKey(),
  name:      varchar('name', { length: 100 }).notNull().unique(),
  slug:      varchar('slug', { length: 100 }).notNull().unique(),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
});

// ───────────────────────────────────────────────
// series
// ───────────────────────────────────────────────
export const series = pgTable('series', {
  id:             serial('id').primaryKey(),
  title:          varchar('title', { length: 500 }).notNull(),
  slug:           varchar('slug', { length: 500 }).notNull().unique(),
  description:    text('description'),
  thumbnailUrl:   varchar('thumbnail_url', { length: 500 }),
  status:         varchar('status', { length: 20 }).notNull().default('ongoing'),
  totalEpisodes:  integer('total_episodes').notNull().default(0),
  createdAt:      timestamptz('created_at').notNull().defaultNow(),
  updatedAt:      timestamptz('updated_at').notNull().defaultNow(),
}, (t) => [
  index('idx_series_status').on(t.status),
  index('idx_series_fts').using('gin', sql`to_tsvector('simple', ${t.title} || ' ' || coalesce(${t.description}, ''))`),
]);

// ───────────────────────────────────────────────
// videos
// ───────────────────────────────────────────────
export const videos = pgTable('videos', {
  id:           serial('id').primaryKey(),
  title:        varchar('title', { length: 500 }).notNull(),
  slug:         varchar('slug', { length: 500 }).notNull().unique(),
  youtubeUrl:   varchar('youtube_url', { length: 500 }).notNull(),
  youtubeId:    varchar('youtube_id', { length: 50 }).notNull().unique(),
  thumbnailUrl: varchar('thumbnail_url', { length: 500 }),
  description:  text('description'),
  duration:     integer('duration'),
  viewCount:    integer('view_count').notNull().default(0),

  type:         varchar('type', { length: 10 }).notNull().default('single'),
  seriesId:     integer('series_id').references(() => series.id, { onDelete: 'set null' }),
  seriesOrder:  integer('series_order'),

  channelId:    integer('channel_id').references(() => channels.id, { onDelete: 'set null' }),
  status:       varchar('status', { length: 20 }).notNull().default('draft'),
  publishedAt:  timestamptz('published_at'),
  createdAt:    timestamptz('created_at').notNull().defaultNow(),
  updatedAt:    timestamptz('updated_at').notNull().defaultNow(),
}, (t) => [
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
  index('idx_videos_fts').using('gin', sql`to_tsvector('simple', ${t.title} || ' ' || coalesce(${t.description}, ''))`),
]);

// ───────────────────────────────────────────────
// junction tables
// ───────────────────────────────────────────────
export const videoGenres = pgTable('video_genres', {
  videoId: integer('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  genreId: integer('genre_id').notNull().references(() => genres.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.videoId, t.genreId] })]);

export const videoTags = pgTable('video_tags', {
  videoId: integer('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  tagId:   integer('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.videoId, t.tagId] })]);

export const seriesGenres = pgTable('series_genres', {
  seriesId: integer('series_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  genreId:  integer('genre_id').notNull().references(() => genres.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.seriesId, t.genreId] })]);

export const seriesTags = pgTable('series_tags', {
  seriesId: integer('series_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  tagId:    integer('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.seriesId, t.tagId] })]);

// ───────────────────────────────────────────────
// Phase 2: users & social features
// ───────────────────────────────────────────────

export const users = pgTable('users', {
  id:           serial('id').primaryKey(),
  email:        varchar('email', { length: 255 }).notNull().unique(),
  username:     varchar('username', { length: 100 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  displayName:  varchar('display_name', { length: 100 }),
  avatarUrl:    varchar('avatar_url', { length: 500 }),
  role:         varchar('role', { length: 20 }).notNull().default('user'),
  isActive:     boolean('is_active').notNull().default(true),
  createdAt:    timestamptz('created_at').notNull().defaultNow(),
  updatedAt:    timestamptz('updated_at').notNull().defaultNow(),
}, (t) => [
  index('idx_users_email').on(t.email),
  index('idx_users_username').on(t.username),
]);

export const refreshTokens = pgTable('refresh_tokens', {
  id:        serial('id').primaryKey(),
  userId:    integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token:     varchar('token', { length: 500 }).notNull().unique(),
  expiresAt: timestamptz('expires_at').notNull(),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
}, (t) => [index('idx_refresh_tokens_token').on(t.token)]);

export const userFavoriteVideos = pgTable('user_favorite_videos', {
  userId:    integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  videoId:   integer('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.videoId] })]);

export const userFavoriteSeries = pgTable('user_favorite_series', {
  userId:    integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  seriesId:  integer('series_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.seriesId] })]);

export const watchHistory = pgTable('watch_history', {
  id:         serial('id').primaryKey(),
  userId:     integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  videoId:    integer('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  progress:   integer('progress').notNull().default(0),
  watchedAt:  timestamptz('watched_at').notNull().defaultNow(),
}, (t) => [
  index('idx_watch_history_user').on(t.userId),
  index('idx_watch_history_watched_at').on(t.watchedAt),
]);

export const userSeriesFollows = pgTable('user_series_follows', {
  userId:      integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  seriesId:    integer('series_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  followedAt:  timestamptz('followed_at').notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.seriesId] })]);

export const comments = pgTable('comments', {
  id:        serial('id').primaryKey(),
  userId:    integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  videoId:   integer('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  content:   text('content').notNull(),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
  updatedAt: timestamptz('updated_at').notNull().defaultNow(),
}, (t) => [
  index('idx_comments_video').on(t.videoId),
  index('idx_comments_user').on(t.userId),
]);
