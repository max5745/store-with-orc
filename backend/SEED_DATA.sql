<<<<<<< HEAD
-- เคลียร์ข้อมูลเก่าทั้งหมดและรีเซ็ตการนับเลข ID ให้เริ่มที่ 1 ใหม่ (CASCADE จะลบข้อมูลที่เกี่ยวข้องกันทิ้งให้ด้วย)
TRUNCATE TABLE public.categories, public.products, public.product_variants RESTART IDENTITY CASCADE;

-- 1. เพิ่มหมวดหมู่สินค้า (Categories)
INSERT INTO public.categories (name) VALUES 
('เครื่องปรุงรส'),
('อาหารแห้งและกึ่งสำเร็จรูป'),
('เครื่องดื่ม'),
('ของใช้ในบ้าน');

-- 2. เพิ่มสินค้าหลัก (Products)
INSERT INTO public.products (name, description, category_id) VALUES 
('น้ำปลาแท้ ตราปลาหมึก', 'น้ำปลาแท้หมักธรรมชาติ กลิ่นหอม', 1),
('น้ำตาลทรายขาว มิตรผล', 'น้ำตาลทรายขาวบริสุทธิ์', 1),
('น้ำมันปาล์ม มรกต', 'น้ำมันพืชสำหรับทอด', 1),
('บะหมี่กึ่งสำเร็จรูป มาม่า', 'เส้นเหนียวนุ่ม อร่อยคุ้นลิ้น', 2),
('ข้าวหอมมะลิ ตราฉัตร', 'ข้าวหอมมะลิ 100% หุงขึ้นหม้อ', 2),
('น้ำดื่มสิงห์', 'น้ำดื่มสะอาด ตราสิงห์', 3),
('กาแฟ เบอร์ดี้ 3in1', 'กาแฟปรุงสำเร็จรูป เข้มข้น', 3),
('ผงซักฟอก บรีสเอกเซล', 'ขจัดคราบฝังลึกได้ดีเยี่ยม', 4),
('สบู่ก้อน นกแก้ว', 'สบู่อาบน้ำกลิ่นหอมสดชื่นยาวนาน', 4);

-- 3. เพิ่มรายละเอียดรุ่นสินค้า (Variants) พร้อมแนบ URL รูปภาพ
INSERT INTO public.product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold, image_url) VALUES 
(1, 'SQ-FS-001', 35.00, 24, 'ขวด 700ml', 5, 'https://images.unsplash.com/photo-1589133464870-b75bd083815b?q=80&w=2070&auto=format&fit=crop'),
(2, 'SQ-SU-001', 25.00, 50, 'ถุง 1kg', 10, 'https://images.unsplash.com/photo-1581447100595-30046554fd72?q=80&w=2070&auto=format&fit=crop'),
(3, 'SQ-PO-001', 48.00, 36, 'ขวด 1L', 6, 'https://images.unsplash.com/photo-1474979266404-7eaacbadcbaf?q=80&w=1920&auto=format&fit=crop'),
(4, 'SQ-MM-001', 6.00, 120, 'ซอง 60g (หมูสับ)', 30, 'https://images.unsplash.com/photo-1612927601601-66384047ad50?q=80&w=1974&auto=format&fit=crop'),
(4, 'SQ-MM-002', 6.00, 120, 'ซอง 60g (ต้มยำกุ้ง)', 30, 'https://images.unsplash.com/photo-1620921515108-61e93ca9142f?q=80&w=1974&auto=format&fit=crop'),
(5, 'SQ-RC-001', 185.00, 15, 'ถุง 5kg', 3, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=2070&auto=format&fit=crop'),
(6, 'SQ-WT-001', 15.00, 60, 'ขวด 1.5L', 12, 'https://images.unsplash.com/photo-1548919973-5dea585f396a?q=80&w=1920&auto=format&fit=crop'),
(7, 'SQ-CF-001', 95.00, 20, 'แพ็ค 27 ซอง', 5, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=2070&auto=format&fit=crop'),
(8, 'SQ-DT-001', 79.00, 12, 'ถุง 800g', 3, 'https://images.unsplash.com/photo-1584622781564-1d9876a13d1e?q=80&w=2070&auto=format&fit=crop'),
(9, 'SQ-SP-001', 15.00, 48, 'ก้อน 105g', 12, 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?q=80&w=1920&auto=format&fit=crop');
=======
-- Run this in your Supabase SQL Editor to insert sample data

-- 1. Insert Categories
INSERT INTO categories (name, description) VALUES 
('Electronics', 'Gadgets, smartphones, and computers'),
('Clothing', 'Apparel, footwear, and accessories'),
('Home & Garden', 'Furniture, kitchen appliances, and decor');

-- 2. Insert Products and their Variants

-- Product 1: iPhone 15 Pro
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('iPhone 15 Pro', 'Latest flagship smartphone from Apple', (SELECT category_id FROM categories WHERE name = 'Electronics'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'APL-IP15P-128', 41900.00, 20, 'เครื่อง', 5 FROM new_product
UNION ALL
SELECT product_id, 'APL-IP15P-256', 45900.00, 15, 'เครื่อง', 5 FROM new_product;

-- Product 2: Basic Cotton T-Shirt
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Basic Cotton T-Shirt', '100% Combed cotton comfortable t-shirt', (SELECT category_id FROM categories WHERE name = 'Clothing'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'TSH-WHT-S', 290.00, 50, 'ตัว', 10 FROM new_product
UNION ALL
SELECT product_id, 'TSH-WHT-M', 290.00, 100, 'ตัว', 10 FROM new_product
UNION ALL
SELECT product_id, 'TSH-WHT-L', 290.00, 80, 'ตัว', 10 FROM new_product;

-- Product 3: Sony WH-1000XM5
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Sony WH-1000XM5', 'Industry leading noise canceling headphones', (SELECT category_id FROM categories WHERE name = 'Electronics'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'SNY-WH1000XM5-B', 14990.00, 12, 'ชิ้น', 2 FROM new_product;

-- Product 4: Air Purifier Pro
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Air Purifier Pro', 'High efficiency air purifier for large rooms', (SELECT category_id FROM categories WHERE name = 'Home & Garden'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'HOM-AP-01', 5900.00, 25, 'เครื่อง', 3 FROM new_product;

-- Product 5: Denim Jeans
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Denim Jeans', 'Classic straight fit denim jeans', (SELECT category_id FROM categories WHERE name = 'Clothing'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'JNS-BLU-32', 1290.00, 30, 'ตัว', 5 FROM new_product
UNION ALL
SELECT product_id, 'JNS-BLU-34', 1290.00, 25, 'ตัว', 5 FROM new_product;

-- Product 6: Coffee Maker
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Coffee Maker', 'Automatic drip coffee maker with timer', (SELECT category_id FROM categories WHERE name = 'Home & Garden'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'HOM-CF-02', 2450.00, 18, 'เครื่อง', 4 FROM new_product;

-- Product 7: Wireless Mouse
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Wireless Mouse', 'Ergonomic wireless mouse with silent clicks', (SELECT category_id FROM categories WHERE name = 'Electronics'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'ELE-WM-05', 890.00, 60, 'อัน', 10 FROM new_product;

-- Product 8: Stainless Steel Kettle
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Stainless Steel Kettle', '1.7L Electric kettle with auto shut-off', (SELECT category_id FROM categories WHERE name = 'Home & Garden'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'HOM-KT-10', 1190.00, 40, 'เครื่อง', 5 FROM new_product;

-- Product 9: Running Shoes
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Running Shoes', 'Lightweight breathable running shoes', (SELECT category_id FROM categories WHERE name = 'Clothing'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'SHO-RUN-42', 2590.00, 15, 'คู่', 3 FROM new_product;

-- Product 10: Desk Lamp LED
WITH new_product AS (
    INSERT INTO products (name, description, category_id, is_active)
    VALUES ('Desk Lamp LED', 'Dimmable LED desk lamp with USB charging port', (SELECT category_id FROM categories WHERE name = 'Home & Garden'), true)
    RETURNING product_id
)
INSERT INTO product_variants (product_id, sku, price, stock_quantity, unit, low_stock_threshold)
SELECT product_id, 'HOM-LP-03', 750.00, 35, 'อัน', 5 FROM new_product;
>>>>>>> 4f3ed960d71b21db94445c26d329c698d742c9f5
