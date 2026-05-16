# CalaTube — Hướng dẫn Deploy lên VPS Ubuntu

> **Cấu hình mục tiêu:** Ubuntu 22.04 LTS · 1 vCPU · 1 GB RAM · 25 GB SSD · 1 TB bandwidth/tháng
>
> Toàn bộ stack chạy trên một máy: PostgreSQL + Redis + Fastify API + SvelteKit Web + Nginx.

---

## Mục lục

1. [Chuẩn bị server](#1-chuẩn-bị-server)
2. [Cài đặt dependencies](#2-cài-đặt-dependencies)
3. [Cấu hình PostgreSQL](#3-cấu-hình-postgresql)
4. [Cấu hình Redis](#4-cấu-hình-redis)
5. [Tạo user deploy và thư mục app](#5-tạo-user-deploy-và-thư-mục-app)
6. [Build trên máy local và upload](#6-build-trên-máy-local-và-upload)
7. [Cấu hình biến môi trường](#7-cấu-hình-biến-môi-trường)
8. [Khởi tạo database](#8-khởi-tạo-database)
9. [Chạy app với PM2](#9-chạy-app-với-pm2)
10. [Cấu hình Nginx](#10-cấu-hình-nginx)
11. [SSL với Let's Encrypt](#11-ssl-với-lets-encrypt)
12. [Firewall](#12-firewall)
13. [Kiểm tra và smoke test](#13-kiểm-tra-và-smoke-test)
14. [Update app (deploy lại)](#14-update-app-deploy-lại)
15. [Monitoring cơ bản](#15-monitoring-cơ-bản)
16. [Khi nào cần nâng cấp server](#16-khi-nào-cần-nâng-cấp-server)

---

## 1. Chuẩn bị server

### 1.1 Đăng nhập lần đầu và update hệ thống

```bash
ssh root@<YOUR_SERVER_IP>

apt update && apt upgrade -y
apt install -y curl wget git unzip htop ufw fail2ban
```

### 1.2 Tạo swap file 2 GB (bắt buộc với 1 GB RAM)

Swap giúp hệ thống không bị OOM (Out of Memory) khi load cao.

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile

# Tự động mount swap khi reboot
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# Giảm swappiness — chỉ dùng swap khi thực sự cần
echo 'vm.swappiness=10' >> /etc/sysctl.conf
echo 'vm.vfs_cache_pressure=50' >> /etc/sysctl.conf
sysctl -p

# Kiểm tra
free -h
```

Kết quả mong muốn: dòng `Swap:` hiển thị `2.0G`.

---

## 2. Cài đặt dependencies

### 2.1 Node.js 20 LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Kiểm tra
node -v   # v20.x.x
npm -v
```

### 2.2 pnpm 9

```bash
npm install -g pnpm@9

# Kiểm tra
pnpm -v   # 9.x.x
```

### 2.3 PM2 (process manager)

```bash
npm install -g pm2

# Tự khởi động PM2 khi reboot
pm2 startup systemd
# Chạy lệnh mà PM2 in ra màn hình (có dạng: sudo env PATH=... pm2 startup ...)
```

### 2.4 PostgreSQL 16

```bash
# Thêm PostgreSQL official repo
apt install -y postgresql-common
/usr/share/postgresql-common/pgdg/apt.postgresql.org.sh

apt install -y postgresql-16

# Kiểm tra
systemctl status postgresql
psql --version   # psql (PostgreSQL) 16.x
```

### 2.5 Redis 7

```bash
apt install -y redis-server

# Kiểm tra
redis-cli ping   # PONG
```

### 2.6 Nginx

```bash
apt install -y nginx certbot python3-certbot-nginx

# Kiểm tra
nginx -v
```

---

## 3. Cấu hình PostgreSQL

### 3.1 Tune RAM (quan trọng với 1 GB RAM)

```bash
nano /etc/postgresql/16/main/postgresql.conf
```

Tìm và sửa các dòng sau (dùng `Ctrl+W` để tìm kiếm trong nano):

```ini
# Giảm shared_buffers từ 256MB xuống 128MB
shared_buffers = 128MB

# Giới hạn RAM tổng PostgreSQL có thể dùng
effective_cache_size = 512MB

# RAM cho mỗi sort/hash operation
work_mem = 4MB

# RAM cho maintenance tasks (VACUUM, CREATE INDEX)
maintenance_work_mem = 32MB

# Giảm max connections — mỗi connection tốn ~5MB RAM
max_connections = 30

# Tắt JIT compiler — tiết kiệm RAM, không cần với workload nhỏ
jit = off

# Logging cơ bản
log_min_duration_statement = 1000   # log query chạy > 1 giây
```

Lưu file (`Ctrl+X` → `Y` → `Enter`).

### 3.2 Tạo database và user

```bash
sudo -u postgres psql
```

Trong psql console:

```sql
CREATE USER calatube WITH PASSWORD 'CHANGE_THIS_STRONG_PASSWORD';
CREATE DATABASE calatube OWNER calatube;
GRANT ALL PRIVILEGES ON DATABASE calatube TO calatube;
\q
```

### 3.3 Khởi động lại PostgreSQL

```bash
systemctl restart postgresql
systemctl enable postgresql
```

---

## 4. Cấu hình Redis

### 4.1 Giới hạn RAM cho Redis

```bash
nano /etc/redis/redis.conf
```

Tìm và sửa/thêm:

```ini
# Giới hạn Redis tối đa 128MB
maxmemory 128mb

# Khi đầy RAM: xóa key ít dùng nhất (phù hợp với cache)
maxmemory-policy allkeys-lru

# Chỉ lắng nghe localhost — không expose ra ngoài
bind 127.0.0.1

# Tắt persistence — app này chỉ dùng Redis làm cache
save ""
appendonly no
```

### 4.2 Khởi động lại Redis

```bash
systemctl restart redis-server
systemctl enable redis-server

# Kiểm tra
redis-cli ping   # PONG
```

---

## 5. Tạo user deploy và thư mục app

Không bao giờ chạy app bằng `root`.

```bash
# Tạo user deploy
useradd -m -s /bin/bash deploy

# Tạo thư mục chứa app (git clone sẽ tạo /var/www/calatube bên trong)
mkdir -p /var/www
chown deploy:deploy /var/www

# Chuyển sang user deploy để kiểm tra
su - deploy
exit
```

---

## 6. Build trên máy local và deploy qua Git

> **Quan trọng:** Không build trên server 1 GB RAM — quá trình build SvelteKit cần ~600 MB RAM và sẽ gây OOM. Luôn build trên máy local rồi push lên Git.

### Tại sao dùng deploy branch?

`dist/` và `build/` đang bị `.gitignore` để giữ nhánh `main` sạch. Giải pháp là dùng một nhánh riêng tên `deploy` — nhánh này commit cả artifact build, server chỉ cần `git pull` là xong.

```
main    ──●──●──●──●──●          (source code, không có artifact)
              \
deploy         ●──●──●──●        (source + artifact, server theo dõi nhánh này)
```

### 6.1 Chuẩn bị một lần duy nhất (máy local)

**Tạo nhánh `deploy`:**

```bash
git checkout -b deploy
git push -u origin deploy
git checkout main
```

**Tạo script `scripts/deploy.sh`:**

```bash
mkdir -p scripts
```

Nội dung file `scripts/deploy.sh`:

```bash
#!/bin/bash
set -e

SERVER="deploy@<YOUR_SERVER_IP>"   # ← Thay bằng IP hoặc domain server
DEPLOY_PATH="/var/www/calatube"
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)

echo "==> [1/5] Build..."
pnpm build

echo "==> [2/5] Chuyển sang nhánh deploy..."
git checkout deploy

echo "==> [3/5] Merge code mới từ main..."
git merge main --no-edit

echo "==> [4/5] Force-add artifact build (bỏ qua .gitignore)..."
git add -f apps/api/dist/
git add -f apps/web/build/
git commit -m "deploy: $(date '+%Y-%m-%d %H:%M')" || echo "(Không có gì thay đổi)"

echo "==> [5/5] Push lên GitHub và trigger server pull..."
git push origin deploy
ssh $SERVER "cd $DEPLOY_PATH && git pull && pnpm install --frozen-lockfile --prod && pm2 restart all && pm2 save"

echo "==> Quay về nhánh $CURRENT_BRANCH..."
git checkout $CURRENT_BRANCH

echo ""
echo "Deploy hoàn tất!"
```

```bash
# Cấp quyền thực thi
chmod +x scripts/deploy.sh
```

Commit script vào `main`:

```bash
git add scripts/deploy.sh
git commit -m "chore: add deploy script"
```

### 6.2 Chuẩn bị một lần duy nhất (server)

**Tạo SSH key cho user `deploy` để pull từ GitHub:**

```bash
su - deploy
ssh-keygen -t ed25519 -C "calatube-server" -f ~/.ssh/id_ed25519 -N ""
cat ~/.ssh/id_ed25519.pub
```

Copy public key in ra, vào **GitHub → repo → Settings → Deploy keys → Add deploy key**, paste vào và tick **Allow read access**.

**Clone repo lần đầu:**

```bash
# Vẫn đang là user deploy trên server
git clone -b deploy git@github.com:<YOUR_USERNAME>/calatube.git /var/www/calatube

cd /var/www/calatube
pnpm install --frozen-lockfile --prod
```

### 6.3 Deploy lần đầu (máy local)

```bash
# Thêm SSH key của máy local vào server (nếu chưa có)
ssh-copy-id deploy@<YOUR_SERVER_IP>

# Chạy script
./scripts/deploy.sh
```

---

## 7. Cấu hình biến môi trường

```bash
# Trên server, tạo file .env
sudo -u deploy nano /var/www/calatube/.env
```

Nội dung file `.env`:

```dotenv
# Database
DATABASE_URL=postgresql://calatube:CHANGE_THIS_STRONG_PASSWORD@localhost:5432/calatube

# Redis
REDIS_URL=redis://127.0.0.1:6379

# API
API_PORT=3000
NODE_ENV=production

# JWT (tạo secret ngẫu nhiên)
JWT_SECRET=CHANGE_THIS_VERY_LONG_RANDOM_SECRET_MIN_32_CHARS

# Web (URL public của API — thay bằng domain thực)
PUBLIC_API_URL=https://api.calatube.com

# Optional: YouTube Data API v3
# YOUTUBE_API_KEY=your_key_here
```

Tạo JWT secret ngẫu nhiên:

```bash
# Chạy lệnh này để tạo secret
openssl rand -base64 48
```

Bảo vệ file `.env`:

```bash
chmod 600 /var/www/calatube/.env
```

---

## 8. Khởi tạo database

### 8.1 Chạy migration (push schema)

```bash
# Trên máy local — push schema lên production database
# Tạm thời forward port 5432 qua SSH tunnel
ssh -L 5432:localhost:5432 deploy@<YOUR_SERVER_IP> -N &

# Trong terminal khác, chạy db:push với DATABASE_URL trỏ vào tunnel
DATABASE_URL=postgresql://calatube:CHANGE_THIS_STRONG_PASSWORD@localhost:5432/calatube \
  pnpm db:push

# Tắt tunnel
kill %1
```

Hoặc chạy trực tiếp trên server:

```bash
ssh deploy@<YOUR_SERVER_IP>
cd /var/www/calatube

# Push schema (cần cài drizzle-kit trên server — chỉ lần đầu)
npx drizzle-kit push --config packages/db/drizzle.config.ts
```

### 8.2 Seed dữ liệu (tùy chọn)

```bash
# Trên server
cd /var/www/calatube
node -e "
  process.env.DATABASE_URL='postgresql://calatube:PASSWORD@localhost:5432/calatube';
  import('./packages/db/src/seed.js');
"
```

---

## 9. Chạy app với PM2

### 9.1 Tạo PM2 ecosystem config

```bash
sudo -u deploy nano /var/www/calatube/ecosystem.config.cjs
```

```javascript
module.exports = {
  apps: [
    {
      name: 'calatube-api',
      script: './apps/api/dist/index.js',
      cwd: '/var/www/calatube',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
      env_file: '/var/www/calatube/.env',
      max_memory_restart: '300M',
      error_file: '/var/log/calatube/api-error.log',
      out_file: '/var/log/calatube/api-out.log',
      time: true,
    },
    {
      name: 'calatube-web',
      script: './apps/web/build/index.js',
      cwd: '/var/www/calatube',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        HOST: '127.0.0.1',
      },
      env_file: '/var/www/calatube/.env',
      max_memory_restart: '200M',
      error_file: '/var/log/calatube/web-error.log',
      out_file: '/var/log/calatube/web-out.log',
      time: true,
    },
  ],
};
```

### 9.2 Tạo thư mục log

```bash
mkdir -p /var/log/calatube
chown deploy:deploy /var/log/calatube
```

### 9.3 Khởi động PM2

```bash
su - deploy
cd /var/www/calatube
pm2 start ecosystem.config.cjs
pm2 save

# Kiểm tra
pm2 status
pm2 logs --lines 50
```

Kết quả mong muốn: cả hai app đều ở trạng thái `online`.

---

## 10. Cấu hình Nginx

### 10.1 Tạo config cho API

```bash
nano /etc/nginx/sites-available/calatube-api
```

```nginx
server {
    listen 80;
    server_name api.calatube.com;  # Thay bằng domain thực

    # Security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";

    # Gzip
    gzip on;
    gzip_types application/json text/plain;
    gzip_min_length 256;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeout
        proxy_connect_timeout 10s;
        proxy_read_timeout 30s;
    }
}
```

### 10.2 Tạo config cho Web

```bash
nano /etc/nginx/sites-available/calatube-web
```

```nginx
server {
    listen 80;
    server_name calatube.com www.calatube.com;  # Thay bằng domain thực

    # Security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;
    gzip_min_length 256;

    # Cache static assets từ SvelteKit (_app/immutable/)
    location ^~ /_app/immutable/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        proxy_connect_timeout 10s;
        proxy_read_timeout 30s;
    }
}
```

### 10.3 Kích hoạt và test

```bash
# Tạo symlink để kích hoạt
ln -s /etc/nginx/sites-available/calatube-api /etc/nginx/sites-enabled/
ln -s /etc/nginx/sites-available/calatube-web /etc/nginx/sites-enabled/

# Xóa config default
rm /etc/nginx/sites-enabled/default

# Test config
nginx -t

# Reload Nginx
systemctl reload nginx
systemctl enable nginx
```

---

## 11. SSL với Let's Encrypt

> Yêu cầu: domain đã trỏ DNS `A record` về IP của server.

```bash
# Cài SSL cho cả hai domain
certbot --nginx -d calatube.com -d www.calatube.com -d api.calatube.com

# Nhập email khi được hỏi
# Chọn "2" để redirect HTTP → HTTPS tự động

# Kiểm tra auto-renew
certbot renew --dry-run
```

Certbot sẽ tự động sửa Nginx config để thêm SSL và tạo cron job tự gia hạn certificate.

---

## 12. Firewall

```bash
# Cho phép SSH, HTTP, HTTPS
ufw allow OpenSSH
ufw allow 'Nginx Full'

# Bật firewall
ufw enable

# Kiểm tra
ufw status
```

Kết quả mong muốn:

```
To                         Action      From
--                         ------      ----
OpenSSH                    ALLOW       Anywhere
Nginx Full                 ALLOW       Anywhere
```

---

## 13. Kiểm tra và smoke test

```bash
# Kiểm tra tất cả services
systemctl status postgresql redis-server nginx
pm2 status

# Test API
curl https://api.calatube.com/api/videos

# Test Web
curl -I https://calatube.com

# Kiểm tra RAM usage
free -h

# Kiểm tra disk
df -h

# Kiểm tra top processes
htop
```

---

## 14. Update app (deploy lại)

Quy trình chuẩn mỗi khi có code mới — chỉ một lệnh duy nhất:

```bash
# Trên máy local, đang ở nhánh main
./scripts/deploy.sh
```

Script tự động làm toàn bộ:

```
pnpm build
  → git checkout deploy
  → git merge main
  → git add -f dist/ build/
  → git commit + git push origin deploy
  → ssh server: git pull + pnpm install --prod + pm2 restart
  → git checkout main
```

### Nếu có thay đổi schema database

Push migration **trước** khi chạy deploy script:

```bash
# Mở SSH tunnel để kết nối vào PostgreSQL trên server
ssh -L 5432:localhost:5432 deploy@<YOUR_SERVER_IP> -N &
TUNNEL_PID=$!

# Push schema từ máy local vào production DB
DATABASE_URL=postgresql://calatube:CHANGE_THIS_STRONG_PASSWORD@localhost:5432/calatube \
  pnpm db:push

# Đóng tunnel
kill $TUNNEL_PID

# Sau đó deploy như bình thường
./scripts/deploy.sh
```

### Xem lịch sử deploy

```bash
git log deploy --oneline
# 3a1f2c4 deploy: 2025-05-15 14:32
# 9b2e1d7 deploy: 2025-05-14 09:10
# ...
```

### Rollback về bản trước

```bash
# Trên server — restart PM2 với code cũ không cần thiết vì git pull đã xảy ra
# Cách nhanh nhất: rollback trên server

ssh deploy@<YOUR_SERVER_IP>
cd /var/www/calatube

# Xem các bản deploy gần đây
git log --oneline -10

# Quay về commit cụ thể
git checkout <COMMIT_HASH>
pm2 restart all
```

---

## 15. Monitoring cơ bản

### Xem log realtime

```bash
# Log của app
pm2 logs calatube-api --lines 100
pm2 logs calatube-web --lines 100

# Log lỗi Nginx
tail -f /var/log/nginx/error.log

# Log PostgreSQL
tail -f /var/log/postgresql/postgresql-16-main.log
```

### Xem memory usage

```bash
# Tổng quan
free -h

# Theo process
pm2 monit

# Chi tiết hơn
htop
```

### Kiểm tra kết nối database

```bash
sudo -u postgres psql -c "SELECT count(*) FROM pg_stat_activity WHERE datname='calatube';"
```

### Cron tự dọn log PM2

```bash
# Cài PM2 log rotate
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 50M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
```

---

## 16. Khi nào cần nâng cấp server

Theo dõi các dấu hiệu sau và nâng cấp lên **2 GB RAM** khi:

| Dấu hiệu | Lệnh kiểm tra | Ngưỡng cần lo |
|---|---|---|
| RAM thực tế gần hết | `free -h` | Used > 850 MB liên tục |
| Swap đang dùng nhiều | `free -h` | Swap > 500 MB |
| Response time API chậm | `curl -w "%{time_total}" https://api.calatube.com/api/videos` | > 500ms |
| PM2 restart do OOM | `pm2 logs` | Thấy "max memory reached" |
| CPU load cao liên tục | `top` | Load average > 2.0 trong 5 phút |

Các nhà cung cấp VPS giá tốt để nâng cấp: **Hetzner** (2GB RAM ~€4/tháng), **DigitalOcean** ($12/tháng), **Vultr** ($12/tháng).

---

## Tóm tắt ports

| Service | Port | Expose ra ngoài? |
|---|---|---|
| Nginx | 80, 443 | Có (qua firewall) |
| Fastify API | 3000 | Không (chỉ qua Nginx) |
| SvelteKit Web | 3001 | Không (chỉ qua Nginx) |
| PostgreSQL | 5432 | Không |
| Redis | 6379 | Không |

---

*Hướng dẫn này dành cho CalaTube trên Ubuntu 22.04 LTS. Cập nhật lần cuối: 2025.*
