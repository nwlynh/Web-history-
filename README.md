# Bản Đồ Lịch Sử Việt Nam

Website tra cứu sự kiện lịch sử Việt Nam trên bản đồ tương tác, kèm trang quản trị dữ liệu.

## Yêu cầu

- **Node.js** 18+
- **MySQL** 8+ (MariaDB tương thích)

## Cài đặt nhanh

```bash
# 0. Đảm bảo MySQL đang chạy trên máy (XAMPP/MAMP/Docker/service đều được)

# 1. Cài dependency
npm install

# 2. Tạo file cấu hình từ mẫu
cp .env.example .env        # Windows (cmd): copy .env.example .env

# 3. Mở .env và sửa DB_USER / DB_PASSWORD khớp với MySQL trên máy bạn
#    (không dùng chung giá trị mẫu trong .env.example, vì đó là mật khẩu MySQL
#    local của máy người viết — máy bạn gần như chắc chắn khác)

# 4. Khởi động (server tự tạo database + bảng + tài khoản admin + dữ liệu mẫu)
npm start
```

Khi chạy đúng, terminal phải in ra dòng `Da ket noi MySQL database "ban_do_lich_su".` rồi mới đến `Server listening on port 3000`. Nếu không thấy dòng đó, xem mục [Lỗi thường gặp](#lỗi-thường-gặp) bên dưới.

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

## Lỗi thường gặp

**Đăng nhập báo lỗi xác thực / trang không có dữ liệu**
→ Hầu hết do server chưa kết nối được MySQL nên bảng và tài khoản admin chưa được tạo. Kiểm tra:
1. MySQL đã khởi động chưa (`mysqladmin ping` hoặc mở XAMPP/MAMP/Docker container).
2. File `.env` đã tồn tại và `DB_USER`/`DB_PASSWORD` đúng với MySQL trên máy bạn (không phải giá trị mẫu trong `.env.example`).
3. Log khi `npm start` có in `Da ket noi MySQL database "..."` không. Nếu thấy lỗi `Access denied` hoặc `ECONNREFUSED`, đó là sai thông tin kết nối hoặc MySQL chưa chạy — sửa `.env` rồi `npm start` lại.

**`ER_NOT_SUPPORTED_AUTH_MODE` khi kết nối MySQL 8**
→ Đổi plugin xác thực cho user MySQL: `ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'mật_khẩu_của_bạn';`

**Port 3000 đã bị dùng**
→ Đổi `PORT` trong `.env` sang giá trị khác (ví dụ `3001`).

## Ghi chú bảo mật

- Đổi `JWT_SECRET` và `ADMIN_PASSWORD` trước khi đưa lên môi trường thật.
- File `.env` không được commit (đã có trong `.gitignore`).
