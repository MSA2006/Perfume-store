-- ============================================
-- ELYSIAN SCENTS - Online Perfume Store
-- Oracle SQL Schema
-- Run this entire file in SQL Developer
-- ============================================

-- Drop tables if they exist (for fresh setup)
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE ORDER_ITEMS CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL; END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE ORDERS CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL; END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE CART CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL; END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE WISHLIST CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL; END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE PRODUCTS CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL; END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE BRANDS CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL; END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE USERS CASCADE CONSTRAINTS';
EXCEPTION WHEN OTHERS THEN NULL; END;
/

-- ============================================
-- TABLE: USERS
-- ============================================
CREATE TABLE USERS (
    user_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name   VARCHAR2(100) NOT NULL,
    email       VARCHAR2(150) NOT NULL UNIQUE,
    password    VARCHAR2(255) NOT NULL,
    phone       VARCHAR2(20),
    address     VARCHAR2(300),
    role        VARCHAR2(10) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: BRANDS
-- ============================================
CREATE TABLE BRANDS (
    brand_id    NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR2(100) NOT NULL UNIQUE,
    description VARCHAR2(500),
    logo_url    VARCHAR2(300),
    origin      VARCHAR2(100),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: PRODUCTS
-- ============================================
CREATE TABLE PRODUCTS (
    product_id  NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    brand_id    NUMBER NOT NULL,
    name        VARCHAR2(150) NOT NULL,
    description VARCHAR2(1000),
    price       NUMBER(10, 2) NOT NULL CHECK (price > 0),
    stock       NUMBER(6) DEFAULT 0 CHECK (stock >= 0),
    size_ml     NUMBER(5),
    category    VARCHAR2(50) CHECK (category IN ('Men', 'Women', 'Unisex')),
    image_url   VARCHAR2(300),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_product_brand FOREIGN KEY (brand_id) REFERENCES BRANDS(brand_id)
);

-- ============================================
-- TABLE: CART
-- ============================================
CREATE TABLE CART (
    cart_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     NUMBER NOT NULL,
    product_id  NUMBER NOT NULL,
    quantity    NUMBER(4) DEFAULT 1 CHECK (quantity > 0),
    added_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cart_user    FOREIGN KEY (user_id)    REFERENCES USERS(user_id),
    CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES PRODUCTS(product_id),
    CONSTRAINT uq_cart_item    UNIQUE (user_id, product_id)
);

-- ============================================
-- TABLE: WISHLIST
-- ============================================
CREATE TABLE WISHLIST (
    wishlist_id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     NUMBER NOT NULL,
    product_id  NUMBER NOT NULL,
    added_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wish_user    FOREIGN KEY (user_id)    REFERENCES USERS(user_id),
    CONSTRAINT fk_wish_product FOREIGN KEY (product_id) REFERENCES PRODUCTS(product_id),
    CONSTRAINT uq_wishlist     UNIQUE (user_id, product_id)
);

-- ============================================
-- TABLE: ORDERS
-- ============================================
CREATE TABLE ORDERS (
    order_id        NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         NUMBER NOT NULL,
    total_amount    NUMBER(10, 2) NOT NULL CHECK (total_amount >= 0),
    status          VARCHAR2(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
    shipping_addr   VARCHAR2(300),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);

-- ============================================
-- TABLE: ORDER_ITEMS
-- ============================================
CREATE TABLE ORDER_ITEMS (
    item_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id    NUMBER NOT NULL,
    product_id  NUMBER NOT NULL,
    quantity    NUMBER(4) NOT NULL CHECK (quantity > 0),
    unit_price  NUMBER(10, 2) NOT NULL CHECK (unit_price > 0),
    CONSTRAINT fk_item_order   FOREIGN KEY (order_id)   REFERENCES ORDERS(order_id),
    CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES PRODUCTS(product_id)
);

-- ============================================
-- SEED DATA: Admin User
-- Password is: admin123 (bcrypt hash - will be replaced by backend)
-- ============================================
INSERT INTO USERS (full_name, email, password, role)
VALUES ('Admin', 'admin@elysianscents.com', '$2b$10$placeholder_will_be_set', 'admin');

-- ============================================
-- SEED DATA: Brands
-- ============================================
INSERT INTO BRANDS (name, description, origin) VALUES ('Versace', 'Bold, glamorous Italian luxury fragrances', 'Italy');
INSERT INTO BRANDS (name, description, origin) VALUES ('Chanel', 'Timeless French elegance and sophistication', 'France');
INSERT INTO BRANDS (name, description, origin) VALUES ('Gucci', 'Modern Italian luxury with eccentric flair', 'Italy');
INSERT INTO BRANDS (name, description, origin) VALUES ('Dior', 'Parisian haute couture meets fine perfumery', 'France');
INSERT INTO BRANDS (name, description, origin) VALUES ('Tom Ford', 'Dark, seductive, and unapologetically luxurious', 'USA');
INSERT INTO BRANDS (name, description, origin) VALUES ('Jo Malone', 'British minimalism with exceptional ingredients', 'UK');

-- ============================================
-- SEED DATA: Products (Versace - brand_id 1)
-- ============================================
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (1, 'Eros', 'A vibrant, sensual fragrance with mint, green apple, and vanilla', 8500, 50, 100, 'Men');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (1, 'Crystal Noir', 'Mysterious floral with gardenia, coconut, and sandalwood', 9200, 40, 90, 'Women');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (1, 'Dylan Blue', 'Fresh aquatic scent with fig leaves and ambrox', 7800, 60, 100, 'Men');

-- SEED DATA: Products (Chanel - brand_id 2)
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (2, 'Chanel No. 5', 'The iconic floral aldehyde. A legend since 1921', 18500, 30, 100, 'Women');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (2, 'Bleu de Chanel', 'Woody aromatic for the modern man. Cedar and vetiver', 15000, 45, 100, 'Men');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (2, 'Chance Eau Tendre', 'Fresh floral with grapefruit, jasmine, and white musk', 14000, 35, 100, 'Women');

-- SEED DATA: Products (Gucci - brand_id 3)
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (3, 'Guilty Pour Homme', 'Lavender and patchouli with a modern twist', 11000, 40, 90, 'Men');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (3, 'Bloom', 'A rich floral bouquet of tuberose and jasmine', 12500, 35, 100, 'Women');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (3, 'Memoire d une Odeur', 'Chamomile and musk for a genderless memory', 13000, 25, 100, 'Unisex');

-- SEED DATA: Products (Dior - brand_id 4)
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (4, 'Sauvage', 'Radical freshness with bergamot and Sichuan pepper', 16000, 55, 100, 'Men');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (4, 'Miss Dior', 'A floral chypre of rose, peony, and patchouli', 14500, 40, 100, 'Women');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (4, 'J adore', 'Sensual femininity through ylang-ylang and rose', 15500, 30, 100, 'Women');

-- SEED DATA: Products (Tom Ford - brand_id 5)
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (5, 'Black Orchid', 'Dark truffle, black orchid, and patchouli luxury', 22000, 20, 100, 'Unisex');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (5, 'Tobacco Vanille', 'Spicy tobacco flower with vanilla bean and cacao', 28000, 15, 50, 'Unisex');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (5, 'Oud Wood', 'Rare oud wood with rose and cardamom', 30000, 10, 50, 'Unisex');

-- SEED DATA: Products (Jo Malone - brand_id 6)
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (6, 'Lime Basil & Mandarin', 'Peppery basil with white thyme, lime zest', 16500, 30, 100, 'Unisex');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (6, 'English Pear & Freesia', 'The freshness of ripe pear with white freesia', 17000, 25, 100, 'Women');
INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
VALUES (6, 'Wood Sage & Sea Salt', 'Ambrette, sea salt, and sage. Open air freedom', 17500, 20, 100, 'Unisex');

COMMIT;

-- ============================================
-- VERIFY
-- ============================================
SELECT 'USERS' as tbl, COUNT(*) as cnt FROM USERS UNION ALL
SELECT 'BRANDS', COUNT(*) FROM BRANDS UNION ALL
SELECT 'PRODUCTS', COUNT(*) FROM PRODUCTS;