# Bản Đồ Lịch Sử Việt Nam

Website tra cứu sự kiện lịch sử Việt Nam trên bản đồ tương tác, kèm trang quản trị dữ liệu.

## Yêu cầu

- **Node.js** 18+
- **MySQL** 8+ (MariaDB tương thích)

## Cài đặt nhanh

```bash
# 1. Cài dependency
npm install

# 2. Tạo file cấu hình
copy .env.example .env
# Chỉnh DB_USER, DB_PASSWORD trong .env

# 3. Khởi động (tự tạo database + bảng + dữ liệu mẫu)
npm start
```

Truy cập:
- **Bản đồ công khai:** http://localhost:3000/
- **Quản trị:** http://localhost:3000/admin (mặc định `admin` / `admin123`)

## Chuyển từ SQLite sang MySQL

Nếu bạn có file `database.sqlite` cũ:

```bash
npm install
npm run migrate:sqlite
# hoặc chỉ định đường dẫn:
node scripts/migrate-sqlite.js path/to/database.sqlite
```

## Cấu trúc dự án

```
├── config/database.js      # Kết nối MySQL (pool + helpers)
├── models/                 # Truy vấn DB + schema + seed
├── controllers/            # Xử lý logic API
├── routes/index.js         # Gom tất cả API routes
├── middleware/             # Auth JWT, validate, upload
├── public/
│   ├── index.html          # Bản đồ công khai
│   ├── admin.html          # Quản trị
│   └── js/api.js           # Helper dùng chung frontend
├── scripts/
│   ├── db-cli.js           # schema | sample | seed
│   └── migrate-sqlite.js   # Migration SQLite → MySQL
└── server.js               # Entry point
```

## Chức năng chính

| Nhóm | Mô tả |
|------|--------|
| **Bản đồ tương tác** | Leaflet + OpenStreetMap, marker theo loại sự kiện, timeline theo năm |
| **Tra cứu & lọc** | Tìm theo từ khoá, loại, khoảng năm |
| **Chi tiết sự kiện** | Mô tả, diễn biến, nhân vật, nguồn, hình ảnh, chia sẻ link |
| **Góp ý** | Khách gửi góp ý/báo lỗi; admin xử lý trong tab Góp ý |
| **Quản trị** | CRUD sự kiện, nhân vật liên quan, diễn biến, upload ảnh, bản nháp/xuất bản, xuất JSON |
| **Hỗ trợ** | Đăng nhập JWT, phân quyền admin/editor (schema), backup qua export JSON |

## API chính

| Method | Endpoint | Mô tả |
|--------|----------|--------|
| GET | `/api/events` | Danh sách sự kiện đã xuất bản |
| GET | `/api/events?all=1` | Tất cả sự kiện (cần JWT admin) |
| GET | `/api/events/:id` | Chi tiết sự kiện |
| POST | `/api/feedback` | Gửi góp ý (công khai) |
| POST | `/api/auth/login` | Đăng nhập quản trị |

## Scripts hữu ích

```bash
npm run db:schema    # In cấu trúc bảng MySQL
npm run db:sample    # In 5 sự kiện mẫu
npm run db:seed      # Nạp lại dữ liệu mẫu (nếu DB trống)
```

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
|------|----------|---------|
| `DB_HOST` | localhost | MySQL host |
| `DB_NAME` | ban_do_lich_su | Tên database |
| `JWT_SECRET` | — | **Bắt buộc đổi** khi deploy |
| `SEED_SAMPLE` | 1 | Tắt nạp dữ liệu mẫu: `0` |

## Ghi chú bảo mật

- Đổi `JWT_SECRET` và `ADMIN_PASSWORD` trước khi đưa lên môi trường thật.
- File `.env` không được commit (đã có trong `.gitignore`).
