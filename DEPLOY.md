# Hướng dẫn deploy CalaTube lên Ubuntu 25

Tài liệu này hướng dẫn cài đặt CalaTube (API + Web) lên một server Ubuntu 25.04 hoặc mới hơn, chạy native (không Docker) với MySQL 8, Redis 7, Nginx reverse proxy và SSL Let's Encrypt.

## 1. Yêu cầu

| Thành phần | Phiên bản tối thiểu |
|---|---|
| OS | Ubuntu 25.04 (Plucky Puffin) hoặc mới hơn |
| RAM | 2 GB (khuyên 4 GB) |
| Disk | 20 GB |
| User | Có quyền `sudo` (không deploy bằng root) |
| Domain | 1 tên miền trỏ A-record về IP server (vd `calatube.example.com`) — tuỳ chọn nhưng cần để bật HTTPS |

Đăng nhập SSH và đảm bảo hostname/timezone hợp lý:

```bash
sudo hostnamectl set-hostname calatube
sudo timedatectl set-timezone Asia/Ho_Chi_Minh
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ca-certificates gnupg ufw build-essential
```

## 2. Tạo user deploy

Không chạy app bằng root. Tạo user riêng:

```bash
sudo adduser --disabled-password --gecos "" calatube
sudo usermod -aG sudo calatube
sudo mkdir -p /home/calatube/.ssh
sudo cp ~/.ssh/authorized_keys /home/calatube/.ssh/
sudo chown -R calatube:calatube /home/calatube/.ssh
sudo chmod 700 /home/calatube/.ssh && sudo chmod 600 /home/calatube/.ssh/authorized_keys
```

Từ đây trở đi, các bước **không có `sudo`** chạy bằng user `calatube` (`su - calatube`).

## 3. Cài Node.js 22 LTS + pnpm

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo corepack enable
corepack prepare pnpm@9.15.9 --activate
node -v && pnpm -v   # node v22.x, pnpm 9.15.x
```

## 4. Cài MySQL 8

Ubuntu 25 mặc định có MySQL 8.x trong repo:

```bash
sudo apt install -y mysql-server
sudo systemctl enable --now mysql
sudo mysql_secure_installation   # đặt root password, remove anonymous users, disallow remote root, drop test db
```

Tạo database + user cho CalaTube:

```bash
sudo mysql -uroot -p <<'SQL'
CREATE DATABASE calatube CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'calatube'@'localhost' IDENTIFIED BY 'DOI_MAT_KHAU_NAY';
GRANT ALL PRIVILEGES ON calatube.* TO 'calatube'@'localhost';
FLUSH PRIVILEGES;
SQL
```

> **Lưu ý:** Đổi `DOI_MAT_KHAU_NAY` thành mật khẩu mạnh và lưu lại — sẽ dùng trong `.env`.

(Tuỳ chọn) Tăng `innodb_buffer_pool_size` trong `/etc/mysql/mysql.conf.d/mysqld.cnf` nếu server có RAM lớn:

```ini
[mysqld]
innodb_buffer_pool_size = 1G
max_connections = 200
```

Reload: `sudo systemctl restart mysql`.

## 5. Cài Redis 7

```bash
sudo apt install -y redis-server
sudo sed -i 's/^supervised .*/supervised systemd/' /etc/redis/redis.conf
sudo systemctl enable --now redis-server
redis-cli ping   # PONG
```

(Tuỳ chọn) Bật password trong `/etc/redis/redis.conf` (`requirepass <password>`) rồi restart và thêm password vào `REDIS_URL` (`redis://:password@localhost:6379`).

## 6. Clone source code

```bash
sudo mkdir -p /var/www && sudo chown calatube:calatube /var/www
cd /var/www
git clone https://github.com/<your-org>/calatube.git
cd calatube
```

## 7. Tạo file `.env`

```bash
cp .env.example .env
nano .env
```

Mẫu cho production:

```env
DATABASE_URL=mysql://calatube:DOI_MAT_KHAU_NAY@localhost:3306/calatube
REDIS_URL=redis://localhost:6379
API_PORT=3000
PUBLIC_API_URL=https://calatube.example.com
JWT_SECRET=$(openssl rand -hex 48)   # sinh chuỗi 96 ký tự ngẫu nhiên
WEB_URL=https://calatube.example.com
NODE_ENV=production
# YOUTUBE_API_KEY=
```

Sinh `JWT_SECRET` mạnh:

```bash
openssl rand -hex 48
```

> **Quan trọng:** `PUBLIC_API_URL` và `WEB_URL` phải đúng domain production (HTTPS) để CORS + cookie scope hoạt động.

## 8. Cài dependencies + build

```bash
pnpm install --frozen-lockfile
pnpm migrate:phase2          # tạo bảng users, refresh_tokens, favorites, ...
pnpm fix:fulltext            # áp dụng FULLTEXT index + trigger total_episodes
pnpm build                   # build cả 3 package (db, api, web)
```

> `pnpm db:push` có bug với MySQL CHECK constraints (xem `CLAUDE.md`) — dùng `migrate:phase2` cho lần migrate đầu. Khi seed mẫu, chạy `pnpm db:seed`.

Web sau khi build sẽ tạo `apps/web/build/index.js` (adapter-node). API build ra `apps/api/dist/index.js`.

## 9. Chạy app với PM2

PM2 quản lý process, auto-restart khi crash, viết log:

```bash
sudo npm install -g pm2
```

Tạo file `ecosystem.config.cjs` ở root repo:

```bash
cat > /var/www/calatube/ecosystem.config.cjs <<'EOF'
module.exports = {
  apps: [
    {
      name: 'calatube-api',
      cwd: '/var/www/calatube/apps/api',
      script: 'node',
      args: '--env-file=/var/www/calatube/.env --import tsx ./src/index.ts',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '500M',
      time: true,
    },
    {
      name: 'calatube-web',
      cwd: '/var/www/calatube/apps/web',
      script: 'node',
      args: 'build/index.js',
      env: {
        NODE_ENV: 'production',
        PORT: '3001',
        ORIGIN: 'https://calatube.example.com',
        PUBLIC_API_URL: 'https://calatube.example.com',
      },
      max_memory_restart: '500M',
      time: true,
    },
  ],
};
EOF
```

> Ghi chú: API chạy qua `tsx` vì `@calatube/db` export trực tiếp từ `.ts` (xem `packages/db/package.json`). Nếu sau này tách build dist riêng cho db thì có thể đổi sang `node dist/index.js`.

Khởi động và bật auto-start khi reboot:

```bash
cd /var/www/calatube
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup systemd -u calatube --hp /home/calatube
# Sao chép command mà PM2 in ra, chạy bằng sudo
pm2 status
pm2 logs calatube-api --lines 50
```

## 10. Nginx reverse proxy

```bash
sudo apt install -y nginx
sudo rm -f /etc/nginx/sites-enabled/default
sudo tee /etc/nginx/sites-available/calatube.conf >/dev/null <<'EOF'
upstream calatube_web { server 127.0.0.1:3001; keepalive 32; }
upstream calatube_api { server 127.0.0.1:3000; keepalive 32; }

server {
  listen 80;
  listen [::]:80;
  server_name calatube.example.com;

  client_max_body_size 10M;
  gzip on;
  gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;
  gzip_min_length 1024;

  # API
  location /api/ {
    proxy_pass http://calatube_api;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Connection "";
    proxy_read_timeout 60s;
  }

  # Service worker và manifest cần header đúng để PWA hoạt động
  location = /sw.js {
    proxy_pass http://calatube_web;
    add_header Cache-Control "no-cache, no-store, must-revalidate";
    add_header Service-Worker-Allowed "/";
  }
  location = /manifest.webmanifest {
    proxy_pass http://calatube_web;
    add_header Cache-Control "public, max-age=3600";
  }

  # Web (SvelteKit adapter-node)
  location / {
    proxy_pass http://calatube_web;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Connection "";
  }
}
EOF
sudo ln -s /etc/nginx/sites-available/calatube.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## 11. HTTPS với Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d calatube.example.com --redirect --agree-tos -m admin@example.com
sudo systemctl status certbot.timer   # auto-renew đã được bật
```

Certbot sẽ tự sửa file Nginx để listen 443 + redirect 80 → 443.

## 12. Firewall (UFW)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

Không mở port 3000 / 3001 ra ngoài — chúng chỉ dùng nội bộ qua Nginx.

## 13. Backup hằng ngày

Tạo script `/usr/local/bin/backup-calatube.sh`:

```bash
sudo tee /usr/local/bin/backup-calatube.sh >/dev/null <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
DEST=/var/backups/calatube
STAMP=$(date +%F)
mkdir -p "$DEST"
mysqldump -u calatube -pDOI_MAT_KHAU_NAY --single-transaction --routines --triggers calatube \
  | gzip > "$DEST/calatube-$STAMP.sql.gz"
find "$DEST" -name "calatube-*.sql.gz" -mtime +14 -delete
EOF
sudo chmod +x /usr/local/bin/backup-calatube.sh
echo "30 2 * * * root /usr/local/bin/backup-calatube.sh" | sudo tee /etc/cron.d/calatube-backup
```

> Lưu thêm `JWT_SECRET` và `.env` ở chỗ an toàn (vd Bitwarden) — mất là toàn bộ refresh token bị invalidate.

## 14. Cập nhật code (deploy mới)

Quy trình standard:

```bash
cd /var/www/calatube
git pull
pnpm install --frozen-lockfile
pnpm build
# Nếu có migration mới:
pnpm migrate:phase2
pm2 reload ecosystem.config.cjs   # zero-downtime reload
pm2 logs --lines 50
```

Có thể viết thành file `deploy.sh` ở root repo để chạy 1 lệnh.

## 15. Kiểm tra sau deploy

```bash
curl -I https://calatube.example.com/                 # 200, có header HSTS sau khi certbot setup
curl https://calatube.example.com/api/health          # {"ok":true}
pm2 status
sudo systemctl status nginx mysql redis-server
```

Trên trình duyệt: mở `https://calatube.example.com`, DevTools → Application → Manifest và Service Workers phải xanh, có thể bấm "Cài đặt" (icon trên address bar Chrome).

## 16. Troubleshooting nhanh

| Triệu chứng | Kiểm tra |
|---|---|
| 502 Bad Gateway | `pm2 logs`, kiểm tra `API_PORT`/`PORT` trùng với upstream Nginx |
| `Access-Control-Allow-Origin` lỗi | `WEB_URL` trong `.env` phải khớp `https://<domain>` (không thừa `/`) |
| Cookie refresh không gửi | Front-end phải fetch qua HTTPS + cùng domain; `SameSite=Lax` chặn cross-site |
| `Error: connect ECONNREFUSED 127.0.0.1:3306` | MySQL chưa start hoặc sai password trong `DATABASE_URL` |
| Service worker không update | Phải có header `Cache-Control: no-cache` cho `/sw.js` (đã set ở Nginx) |
| Build OOM trên server nhỏ | `NODE_OPTIONS=--max-old-space-size=2048 pnpm build` hoặc tạo swap 2 GB |

## 17. Bảo trì

- `pm2 monit` — xem CPU/RAM realtime
- `pm2 logs calatube-api --lines 200` — tail log
- `pm2 reload all` sau khi đổi env (PM2 sẽ đọc lại file `.env` của API qua flag `--env-file`)
- Xoá Redis cache thủ công khi cần: `redis-cli FLUSHDB`
- Update Node/pnpm: `sudo apt update && sudo apt upgrade nodejs` rồi `pm2 update`
