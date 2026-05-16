# CalaTube — Thiết kế Database

Stack: **PostgreSQL** + **Drizzle ORM**

---

## ER Diagram

```
                    ┌──────────┐
                    │  genres  │
                    └────┬─────┘
                         │ nhiều-nhiều
          ┌──────────────┼──────────────┐
          │              │              │
     video_genres   series_genres       │
          │              │              │
          ▼              ▼              │
┌──────────────┐   ┌──────────┐        │
│    videos    │──▶│  series  │        │
└──────┬───────┘   └────┬─────┘        │
       │                │              │
       │ nhiều-nhiều     │ nhiều-nhiều  │
  video_tags        series_tags    tags│
       │                │         ┌───┘
       ▼                ▼         │
    ┌──────┐         ┌──────┐     │
    │ tags │◀────────┘      │◀────┘
    └──────┘
       ▲
       │
┌──────────────┐
│   channels   │◀── videos.channel_id
└──────────────┘

── Phase 2 ──────────────────────────────
┌───────┐
│ users │──▶ user_favorites (video_id)
│       │──▶ watch_history  (video_id)
│       │──▶ series_follows (series_id)
│       │──▶ comments       (video_id)
└───────┘
```

---

## Phase 1 — Core Tables

### `genres` — Thể loại

```sql
CREATE TABLE genres (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  slug        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color       VARCHAR(7),   -- hex, ví dụ: #FF5733
  icon        VARCHAR(50),  -- tên icon, ví dụ: "heart", "skull"
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### `channels` — Kênh YouTube

```sql
CREATE TABLE channels (
  id                  SERIAL PRIMARY KEY,
  name                VARCHAR(255) NOT NULL,
  slug                VARCHAR(255) NOT NULL UNIQUE,
  youtube_channel_id  VARCHAR(100) UNIQUE,
  youtube_channel_url VARCHAR(500),
  avatar_url          VARCHAR(500),
  description         TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### `tags` — Tags tự do

```sql
CREATE TABLE tags (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  slug       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### `series` — Bộ truyện nhiều tập

```sql
CREATE TABLE series (
  id             SERIAL PRIMARY KEY,
  title          VARCHAR(500) NOT NULL,
  slug           VARCHAR(500) NOT NULL UNIQUE,
  description    TEXT,
  thumbnail_url  VARCHAR(500),
  status         VARCHAR(20)  NOT NULL DEFAULT 'ongoing',
                 -- ongoing | completed
  total_episodes INT          NOT NULL DEFAULT 0,
                 -- giữ sync bằng trigger (xem bên dưới)
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```

---

### `videos` — Video (cả đơn và nhiều tập)

```sql
CREATE TABLE videos (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(500) NOT NULL,
  slug          VARCHAR(500) NOT NULL UNIQUE,
  youtube_url   VARCHAR(500) NOT NULL,
  youtube_id    VARCHAR(50)  NOT NULL UNIQUE,
  thumbnail_url VARCHAR(500),
  description   TEXT,
  duration      INT,          -- giây, lấy từ YouTube API
  view_count    INT          NOT NULL DEFAULT 0,

  -- Dạng truyện
  type          VARCHAR(10)  NOT NULL DEFAULT 'single',
                -- single | series
  series_id     INT          REFERENCES series(id) ON DELETE SET NULL,
  series_order  INT,         -- thứ tự tập trong series

  channel_id    INT          REFERENCES channels(id) ON DELETE SET NULL,
  status        VARCHAR(20)  NOT NULL DEFAULT 'draft',
                -- draft | published | hidden
  published_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

  -- Đảm bảo tính nhất quán giữa type và series
  CONSTRAINT chk_series_consistency CHECK (
    (type = 'series' AND series_id IS NOT NULL AND series_order IS NOT NULL)
    OR
    (type = 'single' AND series_id IS NULL AND series_order IS NULL)
  )
);
```

---

### Junction Tables

```sql
-- Video ↔ Genre
CREATE TABLE video_genres (
  video_id INT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  genre_id INT NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (video_id, genre_id)
);

-- Video ↔ Tag
CREATE TABLE video_tags (
  video_id INT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  tag_id   INT NOT NULL REFERENCES tags(id)   ON DELETE CASCADE,
  PRIMARY KEY (video_id, tag_id)
);

-- Series ↔ Genre
CREATE TABLE series_genres (
  series_id INT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
  genre_id  INT NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (series_id, genre_id)
);

-- Series ↔ Tag
CREATE TABLE series_tags (
  series_id INT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
  tag_id    INT NOT NULL REFERENCES tags(id)   ON DELETE CASCADE,
  PRIMARY KEY (series_id, tag_id)
);
```

---

## Phase 2 — User Tables

### `users`

```sql
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255),          -- null nếu đăng nhập OAuth
  username      VARCHAR(100) NOT NULL UNIQUE,
  avatar_url    VARCHAR(500),
  role          VARCHAR(20)  NOT NULL DEFAULT 'user',
                -- user | admin
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```

### `user_favorites` — Video yêu thích

```sql
CREATE TABLE user_favorites (
  user_id    INT         NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  video_id   INT         NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, video_id)
);
```

### `watch_history` — Lịch sử xem

```sql
CREATE TABLE watch_history (
  user_id    INT         NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  video_id   INT         NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, video_id)
  -- ON CONFLICT (user_id, video_id) DO UPDATE SET watched_at = NOW()
);
```

### `series_follows` — Theo dõi series

```sql
CREATE TABLE series_follows (
  user_id    INT         NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  series_id  INT         NOT NULL REFERENCES series(id)  ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, series_id)
);
```

### `comments` — Bình luận

```sql
CREATE TABLE comments (
  id         SERIAL PRIMARY KEY,
  user_id    INT         NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  video_id   INT         NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  content    TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## Indexes

```sql
-- videos: các truy vấn phổ biến
CREATE INDEX idx_videos_status        ON videos(status);
CREATE INDEX idx_videos_type          ON videos(type);
CREATE INDEX idx_videos_series_id     ON videos(series_id);
CREATE INDEX idx_videos_channel_id    ON videos(channel_id);
CREATE INDEX idx_videos_published_at  ON videos(published_at DESC);
CREATE INDEX idx_videos_view_count    ON videos(view_count DESC);

-- series
CREATE INDEX idx_series_status        ON series(status);

-- comments: load theo video
CREATE INDEX idx_comments_video_id    ON comments(video_id);

-- watch_history: load theo user
CREATE INDEX idx_watch_history_user   ON watch_history(user_id, watched_at DESC);

-- Full-text search (PostgreSQL GIN)
CREATE INDEX idx_videos_fts ON videos
  USING GIN(to_tsvector('simple', title || ' ' || COALESCE(description, '')));

CREATE INDEX idx_series_fts ON series
  USING GIN(to_tsvector('simple', title || ' ' || COALESCE(description, '')));
```

---

## Trigger — Tự động cập nhật `series.total_episodes`

```sql
CREATE OR REPLACE FUNCTION sync_series_total_episodes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE series
    SET total_episodes = (
      SELECT COUNT(*) FROM videos
      WHERE series_id = OLD.series_id AND status = 'published'
    )
    WHERE id = OLD.series_id;
  ELSE
    IF NEW.series_id IS NOT NULL THEN
      UPDATE series
      SET total_episodes = (
        SELECT COUNT(*) FROM videos
        WHERE series_id = NEW.series_id AND status = 'published'
      )
      WHERE id = NEW.series_id;
    END IF;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_total_episodes
AFTER INSERT OR UPDATE OR DELETE ON videos
FOR EACH ROW EXECUTE FUNCTION sync_series_total_episodes();
```

---

## Queries thường dùng

### Trang chủ — video mới nhất
```sql
SELECT v.id, v.title, v.slug, v.thumbnail_url, v.type,
       v.view_count, v.published_at,
       s.title AS series_title, v.series_order
FROM videos v
LEFT JOIN series s ON s.id = v.series_id
WHERE v.status = 'published'
ORDER BY v.published_at DESC
LIMIT 20;
```

### Danh sách video theo thể loại
```sql
SELECT v.id, v.title, v.slug, v.thumbnail_url, v.view_count
FROM videos v
JOIN video_genres vg ON vg.video_id = v.id
JOIN genres g ON g.id = vg.genre_id
WHERE g.slug = 'tinh-cam' AND v.status = 'published'
ORDER BY v.published_at DESC
LIMIT 20;
```

### Danh sách tập trong series (điều hướng tập trước/sau)
```sql
SELECT id, title, slug, series_order, thumbnail_url
FROM videos
WHERE series_id = $1 AND status = 'published'
ORDER BY series_order ASC;
```

### Full-text search
```sql
SELECT id, title, slug, thumbnail_url,
       ts_rank(to_tsvector('simple', title || ' ' || COALESCE(description,'')),
               plainto_tsquery('simple', $1)) AS rank
FROM videos
WHERE status = 'published'
  AND to_tsvector('simple', title || ' ' || COALESCE(description,''))
      @@ plainto_tsquery('simple', $1)
ORDER BY rank DESC
LIMIT 20;
```

### Tăng view_count (batch để tránh write storm)
```sql
-- Gọi mỗi X giây hoặc mỗi Y lượt thay vì mỗi request
UPDATE videos SET view_count = view_count + $2
WHERE id = $1;
```

---

## Ghi chú thiết kế

| Quyết định | Lý do |
|---|---|
| `SERIAL` thay vì `UUID` | Join nhanh hơn, index nhỏ hơn — đủ dùng cho scale này |
| `view_count` trên bảng `videos` | Đơn giản; nên batch update qua Redis counter để tránh lock |
| `total_episodes` dùng trigger | Tránh tính lại mỗi lần query, luôn nhất quán |
| `CHECK constraint` trên `videos` | DB tự enforce: series phải có `series_id` + `series_order` |
| Full-text search dùng GIN | Không cần Elasticsearch ở quy mô này; đủ dùng đến ~1M video |
| `watch_history` PK = `(user_id, video_id)` | Mỗi user chỉ lưu 1 record/video, `watched_at` upsert khi xem lại |
