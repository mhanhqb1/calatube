# CalaTube - Website Truyện Video Ngắn

## Tổng quan dự án

**CalaTube** là nền tảng đọc truyện dạng video ngắn, tổng hợp nội dung từ YouTube và hiển thị dưới dạng iframe. Người dùng có thể duyệt, xem và khám phá các video truyện ngắn được phân loại theo thể loại, tác giả, hoặc series.

---

## Ý tưởng định hướng

- **Tagline:** *"Xem truyện theo cách mới"*
- **Đối tượng:** Người yêu thích truyện ngắn, audio drama, truyện kể dạng video
- **Nguồn nội dung:** Video YouTube nhúng qua iframe (không lưu video, chỉ embed)
- **Phong cách UI:** Tối giản, tập trung vào nội dung, dark mode ưu tiên

### Hai dạng truyện

| Dạng | Mô tả | Cách tổ chức |
|---|---|---|
| **Truyện đơn** | Một video khép kín, không có tập tiếp theo | Hiển thị như video độc lập |
| **Truyện nhiều tập** | Nhiều video liên kết thành một bộ/series | Nhóm vào Series, có thứ tự tập |

---

## Chức năng cần thiết

### 1. Trang chủ (Home)
- [ ] Banner/hero section nổi bật với video được đề xuất
- [ ] Danh sách video mới nhất
- [ ] Danh sách video nổi bật / được xem nhiều
- [ ] Carousel theo thể loại
- [ ] Thanh tìm kiếm nhanh

### 2. Quản lý Video
- [ ] Thêm video bằng cách dán YouTube URL
- [ ] Tự động lấy metadata: tiêu đề, thumbnail, mô tả, thời lượng từ YouTube oEmbed/API
- [ ] Tạo slug từ tiêu đề
- [ ] Chọn dạng: **Truyện đơn** (độc lập) hoặc **Truyện nhiều tập** (thuộc series)
- [ ] Gắn thể loại, tags cho video
- [ ] Nếu nhiều tập: gắn vào series và đặt thứ tự tập
- [ ] Trạng thái: Bản nháp / Đã xuất bản / Ẩn

### 3. Xem Video (Video Player Page)
- [ ] Nhúng video YouTube qua iframe (responsive)
- [ ] Tiêu đề, mô tả
- [ ] **Truyện đơn:** Hiển thị thể loại, tags; không có điều hướng tập
- [ ] **Truyện nhiều tập:** Hiển thị tên series, số tập (Tập X/Y); điều hướng tập trước / tập sau
- [ ] Danh sách video liên quan
- [ ] Số lượt xem (đếm phía client hoặc server)
- [ ] Nút chia sẻ

### 4. Phân loại nội dung
- [ ] **Thể loại:** Tình cảm, Kinh dị, Cổ trang, Hài hước, Trinh thám, Hành động, v.v.
- [ ] **Tags:** Gắn nhãn tự do
- [ ] **Dạng truyện:** Truyện đơn / Truyện nhiều tập (dùng để lọc)
- [ ] **Series:** Chỉ áp dụng cho truyện nhiều tập — nhóm video thành một bộ có thứ tự
- [ ] **Kênh/Tác giả:** Liên kết với kênh YouTube gốc

### 5. Tìm kiếm & Lọc
- [ ] Tìm kiếm theo từ khóa (tiêu đề, mô tả, tags)
- [ ] Lọc theo thể loại
- [ ] Lọc theo dạng truyện: Truyện đơn / Truyện nhiều tập
- [ ] Lọc theo trạng thái series: Đang chiếu / Hoàn thành (chỉ áp dụng truyện nhiều tập)
- [ ] Sắp xếp: Mới nhất, Xem nhiều nhất, Đánh giá cao

### 6. Series / Bộ truyện (chỉ dành cho truyện nhiều tập)
- [ ] Trang riêng cho mỗi series
- [ ] Hiển thị danh sách tập theo thứ tự
- [ ] Thông tin tổng quan: số tập, trạng thái (đang chiếu / hoàn thành), thể loại
- [ ] Tiến trình xem (tập đang xem)

### 7. Hệ thống người dùng (tuỳ chọn - giai đoạn 2)
- [ ] Đăng ký / đăng nhập
- [ ] Danh sách yêu thích
- [ ] Lịch sử xem
- [ ] Theo dõi series (nhận thông báo tập mới)
- [ ] Bình luận / phản hồi

### 8. Trang Admin (CMS)
- [ ] Dashboard tổng quan (số video, lượt xem, series)
- [ ] Quản lý video (CRUD)
- [ ] Quản lý series (CRUD)
- [ ] Quản lý thể loại & tags
- [ ] Quản lý kênh/tác giả
- [ ] Xem thống kê lượt xem

### 9. SEO & Meta
- [ ] Dynamic meta tags (title, description, og:image)
- [ ] Sitemap tự động
- [ ] Structured data (VideoObject schema)
- [ ] URL thân thiện (slug)

### 10. Tính năng phụ
- [ ] Dark mode / Light mode
- [ ] Chia sẻ lên mạng xã hội
- [ ] Breadcrumb điều hướng
- [ ] Trang 404 tùy chỉnh
- [ ] Lazy loading thumbnail
- [ ] PWA (Progressive Web App) - xem offline metadata

---

## Cấu trúc dữ liệu chính

### Video
```
id, title, slug, youtube_url, youtube_id, thumbnail_url,
description, duration, view_count,
type (single | series),         -- dạng truyện
series_id (nullable),           -- null nếu là truyện đơn
series_order (nullable),        -- null nếu là truyện đơn
genre_ids[], tags[], channel_id,
status, published_at, created_at
```

### Series (chỉ dùng cho truyện nhiều tập)
```
id, title, slug, description, thumbnail_url,
genre_ids[], tags[], status (ongoing/completed),
total_episodes, created_at
```

### Genre (Thể loại)
```
id, name, slug, description, color, icon
```

### Channel (Kênh)
```
id, name, youtube_channel_url, avatar_url, description
```

---

## Stack công nghệ đã chọn

> **Tiêu chí:** Phổ biến, cộng đồng lớn, dễ tuyển dụng, nhiều tài liệu, dễ scale khi cần.

| Layer | Công nghệ | Lý do chọn |
|---|---|---|
| Frontend | **Next.js 15** (App Router) + Tailwind CSS | Framework React phổ biến nhất, SSR/SSG/ISR linh hoạt, SEO tốt |
| API | **Express.js** (Node.js + TypeScript) | Framework Node.js phổ biến nhất, **layer duy nhất được phép truy cập DB** |
| Database | **MySQL 8** + **Prisma ORM** | MySQL phổ biến, dễ host, Prisma type-safe migration dễ quản lý |
| Cache | **Redis** | Cache response API, session, rate limiting |
| Auth (Phase 2) | **JWT** (access token) + **Refresh Token** | Stateless, dễ scale, không phụ thuộc session server |
| Deploy | **VPS** (DigitalOcean/Hetzner) | API + MySQL + Redis cùng server hoặc tách DB riêng khi cần |

### Kiến trúc phân lớp

```
┌─────────────────────────────────────────┐
│  Browser / Next.js (web)                │
│  - Gọi API qua HTTP (REST)              │
│  - KHÔNG kết nối trực tiếp DB           │
└──────────────┬──────────────────────────┘
               │ HTTP REST API
               ▼
┌─────────────────────────────────────────┐
│  Express.js API (api)                   │
│  - Xử lý logic, auth, validate          │
│  - LAYER DUY NHẤT truy cập DB & Redis  │
└──────────┬──────────────┬───────────────┘
           │              │
           ▼              ▼
    ┌────────────┐  ┌───────────┐
    │  MySQL 8   │  │   Redis   │
    │  (Prisma)  │  │  (Cache)  │
    └────────────┘  └───────────┘
```

### Cấu trúc project

```
calatube/
├── apps/
│   ├── web/          # Next.js 15 frontend (chỉ gọi API, không chạm DB)
│   └── api/          # Express.js backend (kết nối MySQL + Redis)
└── packages/
    └── db/           # Prisma schema + generated client (chỉ api/ dùng)
```

### Chiến lược cache (Redis)

- Trang chủ, danh sách thể loại: TTL 5 phút
- Trang series, chi tiết video: TTL 10 phút
- Invalidate khi admin cập nhật nội dung

---

## Wireframe màn hình chính

```
HOME
┌─────────────────────────────────┐
│  LOGO    [Tìm kiếm...]  Menu    │
├─────────────────────────────────┤
│  ┌───────────────────────────┐  │
│  │   VIDEO NỔI BẬT (iframe) │  │
│  └───────────────────────────┘  │
├─────────────────────────────────┤
│  MỚI NHẤT                       │
│  [thumb][thumb][thumb][thumb]   │
├─────────────────────────────────┤
│  TÌNH CẢM                       │
│  [thumb][thumb][thumb][thumb]   │
├─────────────────────────────────┤
│  KINH DỊ                        │
│  [thumb][thumb][thumb][thumb]   │
└─────────────────────────────────┘

VIDEO PLAYER - Truyện đơn
┌─────────────────────────────────┐
│  ┌───────────────────────────┐  │
│  │     YOUTUBE IFRAME        │  │
│  └───────────────────────────┘  │
│  Tiêu đề video                  │
│  Thể loại: Tình cảm             │
├─────────────────────────────────┤
│  Mô tả                          │
│  Tags: #tinhcam #romance        │
├─────────────────────────────────┤
│  VIDEO LIÊN QUAN                │
│  [thumb][thumb][thumb]          │
└─────────────────────────────────┘

VIDEO PLAYER - Truyện nhiều tập
┌─────────────────────────────────┐
│  ┌───────────────────────────┐  │
│  │     YOUTUBE IFRAME        │  │
│  └───────────────────────────┘  │
│  Tiêu đề video                  │
│  Series: Tên bộ | Tập 3/12      │
│  [← Tập trước]  [Tập sau →]    │
├─────────────────────────────────┤
│  Mô tả                          │
│  Tags: #tinhcam #romance        │
├─────────────────────────────────┤
│  VIDEO LIÊN QUAN                │
│  [thumb][thumb][thumb]          │
└─────────────────────────────────┘
```

---

## Lộ trình phát triển

### Phase 1 - MVP (2-4 tuần)
- Trang chủ với danh sách video
- Trang xem video với iframe
- Trang series
- Tìm kiếm cơ bản
- Admin: Thêm/sửa/xóa video và series

### Phase 2 - Mở rộng (4-6 tuần)
- Hệ thống người dùng (auth)
- Yêu thích & lịch sử xem
- Bình luận
- Thống kê nâng cao

### Phase 3 - Nâng cao (6+ tuần)
- PWA
- Thông báo tập mới
- Gợi ý nội dung cá nhân hóa
- App mobile (React Native / Flutter)

---

## Ghi chú kỹ thuật

- Video YouTube được nhúng qua iframe với `youtube-nocookie.com` để tăng privacy
- Thumbnail lấy từ `img.youtube.com/vi/{video_id}/maxresdefault.jpg`
- Metadata tự động qua YouTube oEmbed API (không cần API key)
- Nếu cần thông tin chi tiết hơn (duration, view count gốc) thì dùng YouTube Data API v3
- Iframe embed URL format: `https://www.youtube-nocookie.com/embed/{video_id}?rel=0&modestbranding=1`
