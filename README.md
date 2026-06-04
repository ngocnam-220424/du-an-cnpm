# Cafe POS Full Stack

Hệ thống POS quản lý quán cafe gồm:

- Frontend: React + Vite + TailwindCSS + Zustand + Axios
- Backend: Spring Boot + Spring Security JWT + Spring Data JPA
- Database: MySQL

## Cấu trúc thư mục

```text
backend/   Spring Boot REST API
frontend/  React Vite POS UI
database/  SQL script tạo database
```

## Tài khoản demo

- Email: `admin@cafepos.vn`
- Mật khẩu: `Cafe@123`

Tài khoản này được backend tự seed khi database chưa có dữ liệu.

## 1. Chạy database MySQL

1. Mở MySQL local.
2. Import file [cafe_pos.sql](/C:/Users/MSI/Documents/New%20project/database/cafe_pos.sql) hoặc chạy:

```sql
SOURCE C:/Users/MSI/Documents/New project/database/cafe_pos.sql;
```

## 2. Chạy backend Spring Boot trong IntelliJ

Yêu cầu:

- Java 17
- Maven 3.9+ hoặc Maven tích hợp của IntelliJ
- MySQL đang chạy tại `localhost:3306`

Các bước:

1. Mở thư mục [backend](/C:/Users/MSI/Documents/New%20project/backend) bằng IntelliJ.
2. Mở file [application.properties](/C:/Users/MSI/Documents/New%20project/backend/src/main/resources/application.properties) và chỉnh `spring.datasource.username/password` nếu máy bạn không dùng `root / 123456`.
3. Chờ IntelliJ tải dependency Maven từ [pom.xml](/C:/Users/MSI/Documents/New%20project/backend/pom.xml).
4. Chạy class [CafePosApplication.java](/C:/Users/MSI/Documents/New%20project/backend/src/main/java/com/cafepos/backend/CafePosApplication.java).
5. Backend chạy tại `http://localhost:8080`.

API chính:

- `POST /api/auth/login`
- `GET /api/tables`
- `PUT /api/tables/{id}/status`
- `GET /api/menu`
- `PUT /api/menu/{id}`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/{id}`
- `POST /api/orders/{id}/refund`
- `POST /api/payment`

## 3. Chạy frontend React trong VS Code

Yêu cầu:

- Node.js 20+ hoặc tương đương

Các bước:

1. Mở thư mục [frontend](/C:/Users/MSI/Documents/New%20project/frontend) bằng VS Code.
2. Tạo file `.env` từ [frontend/.env.example](/C:/Users/MSI/Documents/New%20project/frontend/.env.example) nếu muốn đổi API URL.
3. Cài package:

```bash
cd frontend
npm install
```

4. Chạy dev server:

```bash
npm run dev
```

5. Truy cập `http://localhost:5173`.

## 4. Chức năng đã có

- Đăng nhập bằng JWT, lưu token ở frontend
- Dashboard bàn `T-01` đến `T-20`
- Thêm món, tăng giảm số lượng, lưu đơn realtime theo trạng thái
- Xác nhận đơn, chuyển yêu cầu thanh toán
- Thanh toán bằng tiền mặt, thẻ, QR
- Tính tiền thừa với tiền mặt
- Trang QR cho từng bàn
- Trang khách mở từ QR: `/khach/:tableName`
- Lịch sử đơn hàng theo ngày, xem chi tiết, hoàn tiền

## 5. Ghi chú kỹ thuật

- Frontend đã được kiểm tra bằng `npm run build`.
- Backend hiện cấu hình mặc định cho MySQL. `pom.xml` đã thêm driver PostgreSQL nếu bạn muốn đổi cấu hình datasource sang PostgreSQL.
- Backend có `DataSeeder` để tạo dữ liệu mẫu khi database đang trống.
