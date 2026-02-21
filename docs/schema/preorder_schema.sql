-- FastFood Preorder Platform Database Schema
-- PostgreSQL 14+

CREATE TABLE users (
    user_id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(30) UNIQUE NOT NULL
);

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL,
    role_id INTEGER NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(role_id) ON DELETE CASCADE
);

CREATE TABLE menu_categories (
    category_id BIGSERIAL PRIMARY KEY,
    category_name VARCHAR(80) UNIQUE NOT NULL,
    description TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE menu_items (
    item_id BIGSERIAL PRIMARY KEY,
    item_name VARCHAR(120) NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    category_id BIGINT,
    image_url VARCHAR(500),
    preparation_time_minutes INTEGER DEFAULT 10,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES menu_categories(category_id) ON DELETE SET NULL
);

CREATE TABLE orders (
    order_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pickup_time TIMESTAMP NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    order_status VARCHAR(30) NOT NULL,
    payment_status VARCHAR(30) NOT NULL,
    payment_method VARCHAR(50),
    special_instructions TEXT,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE order_items (
    order_item_id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    item_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES menu_items(item_id) ON DELETE RESTRICT
);

CREATE TABLE shopping_carts (
    cart_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE cart_items (
    cart_item_id BIGSERIAL PRIMARY KEY,
    cart_id BIGINT NOT NULL,
    item_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES shopping_carts(cart_id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES menu_items(item_id) ON DELETE CASCADE,
    UNIQUE (cart_id, item_id)
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_menu_items_available ON menu_items(is_available);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(order_status);
CREATE INDEX idx_orders_pickup_time ON orders(pickup_time);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_cart_items_cart ON cart_items(cart_id);

INSERT INTO roles (role_name) VALUES ('ROLE_USER');
INSERT INTO roles (role_name) VALUES ('ROLE_MANAGER');
INSERT INTO roles (role_name) VALUES ('ROLE_ADMIN');

INSERT INTO menu_categories (category_name, description, display_order) VALUES
    ('Бургеры', 'Сочные бургеры с различными начинками', 1),
    ('Пицца', 'Итальянская пицца на тонком тесте', 2),
    ('Напитки', 'Прохладительные и горячие напитки', 3),
    ('Десерты', 'Сладкие десерты и выпечка', 4),
    ('Салаты', 'Свежие салаты и закуски', 5),
    ('Комбо', 'Выгодные комплексные предложения', 6);

INSERT INTO menu_items (item_name, description, price, category_id, preparation_time_minutes) VALUES
    ('Чизбургер Делюкс', 'Сочная котлета, сыр чеддер, свежие овощи', 350.00, 1, 8),
    ('Биг Бургер', 'Двойная котлета, бекон, специальный соус', 450.00, 1, 10),
    ('Вегги Бургер', 'Овощная котлета, авокадо, томаты', 320.00, 1, 7),
    ('Пицца Маргарита', 'Томаты, моцарелла, базилик', 450.00, 2, 15),
    ('Пицца Пепперони', 'Пепперони, моцарелла, томатный соус', 520.00, 2, 15),
    ('Кола 0.5л', 'Освежающий газированный напиток', 120.00, 3, 2),
    ('Кофе Американо', 'Классический черный кофе', 150.00, 3, 3),
    ('Чизкейк', 'Нежный творожный десерт', 280.00, 4, 5),
    ('Цезарь с курицей', 'Салат с курицей, сыром пармезан', 380.00, 5, 6),
    ('Комбо Бургер+Напиток', 'Чизбургер, картофель фри, напиток', 550.00, 6, 10);

COMMENT ON TABLE users IS 'Registered users of the platform';
COMMENT ON TABLE roles IS 'User roles for access control';
COMMENT ON TABLE menu_items IS 'Available menu items in the restaurant';
COMMENT ON TABLE orders IS 'Customer orders with pickup time';
COMMENT ON TABLE shopping_carts IS 'User shopping carts for order preparation';