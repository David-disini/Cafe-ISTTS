CREATE DATABASE IF NOT EXISTS cafe_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cafe_db;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  email_verified_at TIMESTAMP NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  role ENUM('admin','customer') NOT NULL DEFAULT 'customer',
  remember_token VARCHAR(100) NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, deleted_at TIMESTAMP NULL
);

CREATE TABLE memberships (  -- hanya customer yang punya baris di sini
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  name ENUM('bronze','silver','gold') NOT NULL DEFAULT 'bronze',
  points INT UNSIGNED NOT NULL DEFAULT 0,          -- saldo poin
  lifetime_points INT UNSIGNED NOT NULL DEFAULT 0, -- penentu tier
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE menu_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL
);

CREATE TABLE menus (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  menu_category_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  price DECIMAL(12,2) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  image VARCHAR(255) NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, deleted_at TIMESTAMP NULL,
  FOREIGN KEY (menu_category_id) REFERENCES menu_categories(id)
);

CREATE TABLE suppliers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NULL,
  address VARCHAR(255) NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL
);

CREATE TABLE stocks (  -- stock masuk dari supplier
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  supplier_id BIGINT UNSIGNED NOT NULL,
  menu_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  price DECIMAL(12,2) NOT NULL,   -- harga beli per porsi
  date DATE NOT NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  FOREIGN KEY (menu_id) REFERENCES menus(id)
);

CREATE TABLE events (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  image VARCHAR(255) NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, deleted_at TIMESTAMP NULL
);

CREATE TABLE vouchers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NULL,      -- opsional: voucher khusus event
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  type ENUM('percent','fixed') NOT NULL,
  value DECIMAL(12,2) NOT NULL,
  max_discount DECIMAL(12,2) NULL,
  min_purchase DECIMAL(12,2) NOT NULL DEFAULT 0,
  quota INT UNSIGNED NOT NULL DEFAULT 0,
  used_count INT UNSIGNED NOT NULL DEFAULT 0,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, deleted_at TIMESTAMP NULL,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
);

CREATE TABLE transactions (  -- header
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(30) NOT NULL UNIQUE,
  user_id BIGINT UNSIGNED NOT NULL,
  voucher_id BIGINT UNSIGNED NULL,
  order_type ENUM('dine_in','take_away') NOT NULL DEFAULT 'dine_in',
  table_number VARCHAR(10) NULL,
  subtotal DECIMAL(14,2) NOT NULL,
  discount DECIMAL(14,2) NOT NULL DEFAULT 0,  -- voucher + membership
  total DECIMAL(14,2) NOT NULL,
  points_earned INT UNSIGNED NOT NULL DEFAULT 0,
  payment_method ENUM('cash','qris','transfer','points') NOT NULL,  -- points: 1 poin = Rp1
  payment_proof VARCHAR(255) NULL,
  paid_at DATETIME NULL,
  status ENUM('pending','paid','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (voucher_id) REFERENCES vouchers(id)
);

CREATE TABLE transaction_details (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  transaction_id BIGINT UNSIGNED NOT NULL,
  menu_id BIGINT UNSIGNED NOT NULL,
  price DECIMAL(12,2) NOT NULL,   -- harga saat dibeli
  quantity INT UNSIGNED NOT NULL,
  subtotal DECIMAL(14,2) NOT NULL,
  note VARCHAR(255) NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menus(id)
);

CREATE TABLE notifications (
  id CHAR(36) PRIMARY KEY,
  type VARCHAR(255) NOT NULL,
  notifiable_type VARCHAR(255) NOT NULL,
  notifiable_id BIGINT UNSIGNED NOT NULL,
  data TEXT NOT NULL,
  read_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  INDEX (notifiable_type, notifiable_id)
);

-- ========== DATA AWAL ==========
INSERT INTO users (name,email,password,role) VALUES
('Admin','admin@cafe.test','$2y$12$pSfbctrHdGi.AyjLKrwb/O6lfENgoKF1kG/YPlUU4MiWoqAaSBTJO','admin'),
('Customer','customer@cafe.test','$2y$12$pSfbctrHdGi.AyjLKrwb/O6lfENgoKF1kG/YPlUU4MiWoqAaSBTJO','customer');
INSERT INTO memberships (user_id) VALUES (2);
INSERT INTO menu_categories (name) VALUES ('Coffee'),('Non Coffee'),('Food');
INSERT INTO menus (menu_category_id,name,price,stock) VALUES
(1,'Es Kopi Susu',22000,50),(2,'Matcha Latte',28000,40),(3,'Croissant',25000,20);
INSERT INTO suppliers (name) VALUES ('CV Sumber Rasa');
INSERT INTO events (title,start_at,end_at) VALUES ('Live Music Night','2027-01-09 19:00:00','2027-01-09 22:00:00');
INSERT INTO vouchers (event_id,code,name,type,value,max_discount,min_purchase,quota,start_date,end_date) VALUES
(1,'MUSIC10','Diskon Live Music','percent',10,15000,50000,100,'2027-01-01','2027-01-31');
