# Bản Đồ Sự Kiện Lịch Sử Việt Nam

Ứng dụng tra cứu sự kiện lịch sử Việt Nam trên bản đồ Leaflet/OpenStreetMap. Backend dùng Node.js, Express.js, MySQL, bcrypt và JWT; frontend là HTML/CSS/JavaScript thuần.

## Chức năng

- Khách xem bản đồ, lớp lãnh thổ `final_1`, marker, timeline, tìm kiếm, bộ lọc và chi tiết sự kiện.
- Người dùng thường đăng ký/đăng nhập và gửi góp ý hoặc báo lỗi có gắn danh tính tài khoản.
- Admin/editor quản lý sự kiện, nháp/xuất bản, loại sự kiện, nhân vật, địa danh, diễn biến, ảnh và trạng thái góp ý.
- Các API ghi dữ liệu dùng JWT và chỉ role `admin`/`editor` được phép quản trị.
- MySQL là database duy nhất cần cho server chính. SQLite chỉ là dependency phát triển để chạy script chuyển dữ liệu cũ.

## Yêu cầu

- Node.js 18+
- MySQL 8+ hoặc MariaDB tương thích
- Windows PowerShell (các lệnh dưới đây dùng `npm.cmd`)

## 1. Tạo database và user MySQL

Đăng nhập MySQL bằng tài khoản có quyền quản trị, sau đó chạy:

```sql
CREATE DATABASE IF NOT EXISTS ban_do_lich_su
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'bdls'@'localhost' IDENTIFIED BY 'mat-khau-rieng-cua-ban';
GRANT ALL PRIVILEGES ON ban_do_lich_su.* TO 'bdls'@'localhost';
FLUSH PRIVILEGES;
```

Ứng dụng cũng có thể tự tạo database nếu `DB_USER` có quyền `CREATE DATABASE`. Với user giới hạn quyền như trên, hãy tạo database trước.

## 2. Cài đặt và cấu hình

```powershell
npm.cmd install
Copy-Item .env.example .env
```

Sửa `.env` và điền ít nhất:

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_USER=bdls
DB_PASSWORD=mat-khau-rieng-cua-ban
DB_NAME=ban_do_lich_su
JWT_SECRET=chuoi-ngau-nhien-dai-va-bi-mat
```

Không commit `.env`. Nếu repository cũ từng theo dõi file này, chạy một lần trước khi commit:

```powershell
git rm --cached .env
```

## 3. Khởi tạo schema và dữ liệu

Server tự tạo/nâng cấp các bảng khi khởi động. Có thể kiểm tra schema thủ công:

```powershell
npm.cmd run db:schema
```

Các bảng chính:

- `nguoi_dung`: tài khoản và role `admin`/`editor`/`user`;
- `su_kien`, `loai_su_kien`;
- `nhan_vat`, `sk_nv`;
- `dia_danh`, `dien_bien_su_kien`;
- `gop_y` gắn với `user_id`;
- `hinh_anh_su_kien`.

`SEED_SAMPLE=1` chỉ nạp dữ liệu mẫu khi bảng sự kiện đang trống. Đặt `SEED_SAMPLE=0` để tắt.

### Tài khoản admin mẫu

Lần khởi tạo đầu tiên, hệ thống tạo admin từ các biến:

```dotenv
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_NAME=Quản trị viên
```

Tài khoản mẫu là `admin` / `admin123` nếu giữ nguyên cấu hình. Hãy đổi mật khẩu và `JWT_SECRET` trước khi triển khai thật. Mật khẩu được băm bằng bcrypt, không lưu plain text trong MySQL.

## 4. Migration SQLite sang MySQL

Backup cũ trong dự án nằm tại `database/history_map_backup.sqlite`. Script mặc định đọc file này:

```powershell
npm.cmd run migrate:sqlite
```

Hoặc truyền đường dẫn khác:

```powershell
node scripts/migrate-sqlite.js C:\duong-dan\database.sqlite
```

Migration hỗ trợ loại sự kiện, sự kiện, nhân vật, liên kết sự kiện–nhân vật, diễn biến, địa danh, user, góp ý và ảnh nếu các bảng tồn tại. Script dùng upsert và có thể chạy lại; nên chạy trên database trống để tránh xung đột ID với dữ liệu nhập thủ công.

## 5. Chạy server

```powershell
npm.cmd start
```

Truy cập:

- Public: <http://localhost:3000/>
- Admin: <http://localhost:3000/admin>
- API sự kiện: <http://localhost:3000/api/events>

## API chính

| Method | Endpoint | Quyền |
|---|---|---|
| `POST` | `/api/auth/register` | Public, luôn tạo role `user` |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | JWT |
| `POST` | `/api/auth/logout` | JWT |
| `GET` | `/api/events` | Public, chỉ sự kiện đã xuất bản |
| `GET` | `/api/events?all=1` | Admin/editor, gồm bản nháp |
| `POST/PUT/DELETE` | `/api/events` | Admin/editor |
| `POST` | `/api/feedback` | User đã đăng nhập |
| `GET/PUT/DELETE` | `/api/feedback` | Admin/editor |

Các route ghi cho `event-types`, `nhan-vat`, `locations`, `sub-events`, `images` và `upload` cũng yêu cầu role admin/editor.

## Kiểm thử nhanh

1. Mở `/`: xác nhận có nền OpenStreetMap, lớp `final_1`, marker, timeline, danh sách và bộ lọc.
2. Đăng ký user thường, đăng nhập và gửi góp ý.
3. Thử mở `/admin` bằng user thường: hệ thống phải từ chối quyền quản trị.
4. Đăng nhập `/admin` bằng admin/editor.
5. Tạo một sự kiện ở trạng thái `ban-nhap`; xác nhận public chưa thấy.
6. Chuyển sang `da-xuat-ban`; xác nhận marker xuất hiện trên public.
7. Sửa rồi xóa sự kiện test; kiểm tra tab Góp ý và Danh mục.

## Cấu trúc

```text
config/         Kết nối MySQL
controllers/    Xử lý request/response
middleware/     JWT, role guard, validation, upload, lỗi
models/         Truy vấn MySQL và schema
routes/         Express API routes
public/         Public map, admin và final_1 GeoJSON
scripts/        CLI schema/seed và migration SQLite → MySQL
server.js       Entry point
```

Không đưa `node_modules`, `.env`, file log, SQLite backup mới hoặc ảnh upload runtime vào Git.
