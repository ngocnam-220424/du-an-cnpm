-- ============================================================
-- CƠ SỞ DỮ LIỆU KING'S COFFEE POS
-- Bản thay thế đầy đủ: Quản lý bàn, POS, Thanh toán, Lịch sử,
-- QR bàn, Quản lý kho và Thống kê doanh thu.
--
-- Lưu ý kỹ thuật:
-- - Tên bảng/cột giữ dạng không dấu để backend Spring Boot và React đọc ổn định.
-- - Phần dữ liệu hiển thị, ghi chú, mô tả, thông báo đều dùng tiếng Việt.
-- - Các mã như COFFEE, AVAILABLE, IMPORT là mã hệ thống để chương trình xử lý.
--   Khi hiển thị lên giao diện đã được Việt hóa: Cà phê, Còn món, Nhập kho...
-- ============================================================

CREATE DATABASE IF NOT EXISTS cafe_pos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cafe_pos;

SET FOREIGN_KEY_CHECKS = 0;
DROP VIEW IF EXISTS v_daily_revenue_by_item;
DROP VIEW IF EXISTS v_daily_revenue_by_table;
DROP VIEW IF EXISTS v_daily_revenue_summary;
DROP VIEW IF EXISTS v_thong_ke_doanh_thu_theo_mon;
DROP VIEW IF EXISTS v_thong_ke_doanh_thu_theo_ban;
DROP VIEW IF EXISTS v_thong_ke_tong_doanh_thu_ngay;
DROP TABLE IF EXISTS inventory_transactions;
DROP TABLE IF EXISTS inventory_items;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS `tables`;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- =========================
-- NGƯỜI DÙNG HỆ THỐNG
-- =========================
CREATE TABLE users (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã người dùng',
  name VARCHAR(120) NOT NULL COMMENT 'Tên nhân viên/quản lý',
  email VARCHAR(150) NOT NULL UNIQUE COMMENT 'Email đăng nhập',
  password VARCHAR(255) NOT NULL COMMENT 'Mật khẩu đã mã hóa',
  role VARCHAR(30) NOT NULL COMMENT 'Vai trò: ADMIN là quản lý, CASHIER là thu ngân',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng tài khoản người dùng';

-- =========================
-- BÀN TRONG QUÁN
-- =========================
CREATE TABLE `tables` (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã bàn',
  name VARCHAR(20) NOT NULL UNIQUE COMMENT 'Tên bàn, ví dụ T-01, T-02',
  status VARCHAR(40) NOT NULL COMMENT 'Trạng thái bàn: EMPTY=Trống, SERVING=Đang phục vụ, CONFIRMED=Đã xác nhận, PAYMENT_REQUESTED=Yêu cầu thanh toán',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng quản lý bàn';

-- =========================
-- MÓN TRONG MENU
-- =========================
CREATE TABLE menu_items (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã món',
  name VARCHAR(150) NOT NULL COMMENT 'Tên món hiển thị bằng tiếng Việt',
  price DECIMAL(12, 2) NOT NULL COMMENT 'Giá bán của món',
  image VARCHAR(500) NOT NULL COMMENT 'Đường dẫn ảnh món',
  category VARCHAR(30) NOT NULL COMMENT 'Danh mục: COFFEE=Cà phê, TEA=Trà, CAKE=Bánh ngọt',
  status VARCHAR(30) NOT NULL COMMENT 'Trạng thái món: AVAILABLE=Còn món, OUT_OF_STOCK=Hết món, DELETED=Đã xóa/ẩn khỏi menu',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng danh sách món';

-- =========================
-- ĐƠN HÀNG
-- =========================
CREATE TABLE orders (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã đơn hàng',
  table_id BIGINT NOT NULL COMMENT 'Bàn gọi món',
  total DECIMAL(12, 2) NOT NULL COMMENT 'Tổng tiền đơn hàng',
  status VARCHAR(40) NOT NULL COMMENT 'Trạng thái đơn: SERVING=Đang phục vụ, CONFIRMED=Đã xác nhận, PAYMENT_REQUESTED=Yêu cầu thanh toán, PAID=Đã thanh toán',
  created_at DATETIME NOT NULL COMMENT 'Thời gian tạo đơn',
  PRIMARY KEY (id),
  INDEX idx_orders_table_id (table_id),
  INDEX idx_orders_created_at (created_at),
  CONSTRAINT fk_orders_table FOREIGN KEY (table_id) REFERENCES `tables` (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng đơn hàng';

-- =========================
-- CHI TIẾT MÓN TRONG ĐƠN
-- =========================
CREATE TABLE order_items (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã dòng chi tiết đơn',
  order_id BIGINT NOT NULL COMMENT 'Mã đơn hàng',
  menu_item_id BIGINT NOT NULL COMMENT 'Mã món',
  quantity INT NOT NULL COMMENT 'Số lượng khách gọi',
  price DECIMAL(12, 2) NOT NULL COMMENT 'Giá tại thời điểm gọi món',
  PRIMARY KEY (id),
  INDEX idx_order_items_order_id (order_id),
  INDEX idx_order_items_menu_item_id (menu_item_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_menu FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng chi tiết đơn hàng';

-- =========================
-- THANH TOÁN
-- =========================
CREATE TABLE payments (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã thanh toán',
  order_id BIGINT NOT NULL COMMENT 'Đơn hàng được thanh toán',
  method VARCHAR(30) NOT NULL COMMENT 'Phương thức: CASH=Tiền mặt, CARD=Thẻ, QR=Chuyển khoản QR',
  amount DECIMAL(12, 2) NOT NULL COMMENT 'Số tiền thanh toán',
  cash_received DECIMAL(12, 2) NULL COMMENT 'Tiền khách đưa nếu thanh toán tiền mặt',
  change_amount DECIMAL(12, 2) NULL COMMENT 'Tiền thối lại cho khách',
  created_at DATETIME NOT NULL COMMENT 'Thời gian thanh toán',
  PRIMARY KEY (id),
  UNIQUE KEY ux_payments_order (order_id),
  INDEX idx_payments_created_at (created_at),
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng thanh toán';

-- =========================
-- QUẢN LÝ KHO
-- Mỗi món trong menu có một dòng tồn kho tương ứng.
-- =========================
CREATE TABLE inventory_items (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã hàng hóa trong kho',
  menu_item_id BIGINT NULL COMMENT 'Mã món liên kết với menu',
  name VARCHAR(150) NOT NULL COMMENT 'Tên hàng hóa/món trong kho',
  quantity INT NOT NULL DEFAULT 0 COMMENT 'Số lượng tồn kho hiện tại',
  unit VARCHAR(50) NOT NULL DEFAULT 'ly' COMMENT 'Đơn vị tính: ly, chai, cái, phần...',
  min_quantity INT NOT NULL DEFAULT 10 COMMENT 'Ngưỡng cảnh báo sắp hết hàng',
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Trạng thái quản lý kho: ACTIVE=Đang quản lý',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời gian tạo dòng kho',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Thời gian cập nhật kho gần nhất',
  PRIMARY KEY (id),
  UNIQUE KEY ux_inventory_menu_item (menu_item_id),
  INDEX idx_inventory_items_menu_item_id (menu_item_id),
  CONSTRAINT fk_inventory_menu_item FOREIGN KEY (menu_item_id) REFERENCES menu_items (id) ON DELETE SET NULL,
  CONSTRAINT chk_inventory_quantity_non_negative CHECK (quantity >= 0),
  CONSTRAINT chk_inventory_min_quantity_non_negative CHECK (min_quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng quản lý số lượng tồn kho';

CREATE TABLE inventory_transactions (
  id BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Mã giao dịch kho',
  inventory_item_id BIGINT NOT NULL COMMENT 'Mã hàng hóa trong kho',
  menu_item_id BIGINT NULL COMMENT 'Mã món liên quan nếu có',
  type VARCHAR(20) NOT NULL COMMENT 'Loại giao dịch: IMPORT=Nhập kho, EXPORT=Xuất kho, SALE=Bán hàng tự động trừ kho, ADJUST=Điều chỉnh kho',
  quantity INT NOT NULL COMMENT 'Số lượng nhập/xuất/trừ',
  before_quantity INT NOT NULL DEFAULT 0 COMMENT 'Tồn kho trước giao dịch',
  after_quantity INT NOT NULL DEFAULT 0 COMMENT 'Tồn kho sau giao dịch',
  note VARCHAR(255) NULL COMMENT 'Ghi chú bằng tiếng Việt',
  ref_order_id BIGINT NULL COMMENT 'Mã đơn hàng liên quan nếu là bán hàng',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời gian ghi nhận giao dịch kho',
  PRIMARY KEY (id),
  INDEX idx_inventory_transactions_item_id (inventory_item_id),
  INDEX idx_inventory_transactions_created_at (created_at),
  INDEX idx_inventory_transactions_type (type),
  CONSTRAINT fk_inventory_transactions_item FOREIGN KEY (inventory_item_id) REFERENCES inventory_items (id),
  CONSTRAINT fk_inventory_transactions_menu FOREIGN KEY (menu_item_id) REFERENCES menu_items (id) ON DELETE SET NULL,
  CONSTRAINT fk_inventory_transactions_order FOREIGN KEY (ref_order_id) REFERENCES orders (id) ON DELETE SET NULL,
  CONSTRAINT chk_inventory_transaction_quantity_positive CHECK (quantity > 0),
  CONSTRAINT chk_inventory_transaction_type CHECK (type IN ('IMPORT', 'EXPORT', 'SALE', 'ADJUST'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng lịch sử nhập kho, xuất kho và bán hàng';

-- =========================
-- DỮ LIỆU MẪU TIẾNG VIỆT
-- Tài khoản admin sẽ được backend tự tạo nếu chưa có.
-- =========================
INSERT INTO `tables` (name, status) VALUES
('T-01','EMPTY'),('T-02','EMPTY'),('T-03','EMPTY'),('T-04','EMPTY'),('T-05','EMPTY'),
('T-06','EMPTY'),('T-07','EMPTY'),('T-08','EMPTY'),('T-09','EMPTY'),('T-10','EMPTY'),
('T-11','EMPTY'),('T-12','EMPTY'),('T-13','EMPTY'),('T-14','EMPTY'),('T-15','EMPTY'),
('T-16','EMPTY'),('T-17','EMPTY'),('T-18','EMPTY'),('T-19','EMPTY'),('T-20','EMPTY');

INSERT INTO menu_items (name, price, image, category, status) VALUES
('Cà phê đen', 25000, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80', 'COFFEE', 'AVAILABLE'),
('Cà phê sữa', 30000, 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80', 'COFFEE', 'AVAILABLE'),
('Bạc xỉu', 35000, 'https://images.unsplash.com/photo-1497636577773-f1231844b336?auto=format&fit=crop&w=800&q=80', 'COFFEE', 'AVAILABLE'),
('Trà đào cam sả', 49000, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80', 'TEA', 'AVAILABLE'),
('Trà vải hoa hồng', 52000, 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80', 'TEA', 'AVAILABLE'),
('Trà chanh mật ong', 35000, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80', 'TEA', 'AVAILABLE'),
('Bánh sừng bò bơ', 35000, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80', 'CAKE', 'AVAILABLE'),
('Bánh tiramisu', 65000, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80', 'CAKE', 'AVAILABLE'),
('Bánh phô mai việt quất', 68000, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80', 'CAKE', 'AVAILABLE');

INSERT INTO inventory_items (menu_item_id, name, quantity, unit, min_quantity, status)
SELECT id, name, 0, 'ly', 10, 'ACTIVE'
FROM menu_items;

UPDATE inventory_items SET unit = 'cái' WHERE name LIKE 'Bánh%';

-- =========================
-- TRIGGER TỰ ĐỘNG QUẢN LÝ KHO
-- =========================
DELIMITER $$
CREATE TRIGGER trg_menu_items_after_insert_create_inventory
AFTER INSERT ON menu_items
FOR EACH ROW
BEGIN
  INSERT INTO inventory_items (menu_item_id, name, quantity, unit, min_quantity, status)
  VALUES (NEW.id, NEW.name, 0, IF(NEW.category = 'CAKE', 'cái', 'ly'), 10, 'ACTIVE');
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER trg_menu_items_after_update_sync_inventory_name
AFTER UPDATE ON menu_items
FOR EACH ROW
BEGIN
  IF NEW.name <> OLD.name THEN
    UPDATE inventory_items
    SET name = NEW.name
    WHERE menu_item_id = NEW.id;
  END IF;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER trg_payments_before_insert_check_stock
BEFORE INSERT ON payments
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1
    FROM order_items oi
    JOIN inventory_items ii ON ii.menu_item_id = oi.menu_item_id
    WHERE oi.order_id = NEW.order_id
      AND ii.status = 'ACTIVE'
      AND ii.quantity < oi.quantity
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Không đủ số lượng tồn kho để thanh toán đơn hàng';
  END IF;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER trg_payments_after_insert_deduct_stock
AFTER INSERT ON payments
FOR EACH ROW
BEGIN
  INSERT INTO inventory_transactions (
    inventory_item_id,
    menu_item_id,
    type,
    quantity,
    before_quantity,
    after_quantity,
    note,
    ref_order_id,
    created_at
  )
  SELECT
    ii.id,
    ii.menu_item_id,
    'SALE',
    oi.quantity,
    ii.quantity,
    ii.quantity - oi.quantity,
    CONCAT('Bán hàng tự động từ đơn #', NEW.order_id),
    NEW.order_id,
    NEW.created_at
  FROM order_items oi
  JOIN inventory_items ii ON ii.menu_item_id = oi.menu_item_id
  WHERE oi.order_id = NEW.order_id
    AND ii.status = 'ACTIVE';

  UPDATE inventory_items ii
  JOIN order_items oi ON oi.menu_item_id = ii.menu_item_id
  SET ii.quantity = ii.quantity - oi.quantity
  WHERE oi.order_id = NEW.order_id
    AND ii.status = 'ACTIVE';
END$$
DELIMITER ;

-- =========================
-- VIEW THỐNG KÊ CHO BACKEND
-- =========================
CREATE VIEW v_daily_revenue_by_item AS
SELECT
  DATE(p.created_at) AS revenue_date,
  mi.id AS menu_item_id,
  mi.name AS item_name,
  SUM(oi.quantity) AS quantity_sold,
  SUM(oi.quantity * oi.price) AS revenue
FROM payments p
JOIN orders o ON o.id = p.order_id
JOIN order_items oi ON oi.order_id = o.id
JOIN menu_items mi ON mi.id = oi.menu_item_id
GROUP BY DATE(p.created_at), mi.id, mi.name;

CREATE VIEW v_daily_revenue_by_table AS
SELECT
  DATE(p.created_at) AS revenue_date,
  t.id AS table_id,
  t.name AS table_name,
  COUNT(DISTINCT o.id) AS order_count,
  SUM(p.amount) AS revenue
FROM payments p
JOIN orders o ON o.id = p.order_id
JOIN `tables` t ON t.id = o.table_id
GROUP BY DATE(p.created_at), t.id, t.name;

CREATE VIEW v_daily_revenue_summary AS
SELECT
  x.revenue_date,
  x.total_revenue,
  x.total_orders,
  COALESCE(y.total_items_sold, 0) AS total_items_sold
FROM (
  SELECT
    DATE(p.created_at) AS revenue_date,
    SUM(p.amount) AS total_revenue,
    COUNT(DISTINCT p.order_id) AS total_orders
  FROM payments p
  GROUP BY DATE(p.created_at)
) x
LEFT JOIN (
  SELECT
    DATE(p.created_at) AS revenue_date,
    SUM(oi.quantity) AS total_items_sold
  FROM payments p
  JOIN order_items oi ON oi.order_id = p.order_id
  GROUP BY DATE(p.created_at)
) y ON y.revenue_date = x.revenue_date;

-- =========================
-- VIEW TIẾNG VIỆT ĐỂ GIẢI THÍCH VỚI GIẢNG VIÊN
-- =========================
CREATE VIEW v_thong_ke_doanh_thu_theo_mon AS
SELECT
  revenue_date AS ngay_thanh_toan,
  menu_item_id AS ma_mon,
  item_name AS ten_mon,
  quantity_sold AS so_luong_da_ban,
  revenue AS doanh_thu
FROM v_daily_revenue_by_item;

CREATE VIEW v_thong_ke_doanh_thu_theo_ban AS
SELECT
  revenue_date AS ngay_thanh_toan,
  table_id AS ma_ban,
  table_name AS ten_ban,
  order_count AS so_don,
  revenue AS doanh_thu
FROM v_daily_revenue_by_table;

CREATE VIEW v_thong_ke_tong_doanh_thu_ngay AS
SELECT
  revenue_date AS ngay_thanh_toan,
  total_revenue AS tong_doanh_thu,
  total_orders AS tong_so_don,
  total_items_sold AS tong_so_mon_da_ban
FROM v_daily_revenue_summary;

-- =========================
-- GỢI Ý TRUY VẤN KIỂM TRA
-- =========================
-- Xem kho: SELECT name AS ten_mon, quantity AS ton_kho, unit AS don_vi FROM inventory_items;
-- Xem lịch sử kho: SELECT type AS loai_giao_dich, note AS ghi_chu, quantity AS so_luong FROM inventory_transactions;
-- Xem thống kê theo món: SELECT * FROM v_thong_ke_doanh_thu_theo_mon;
-- Xem thống kê theo bàn: SELECT * FROM v_thong_ke_doanh_thu_theo_ban;
-- Xem tổng doanh thu ngày: SELECT * FROM v_thong_ke_tong_doanh_thu_ngay;
