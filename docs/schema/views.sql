-- Database Views for FastFood Preorder Platform

CREATE OR REPLACE VIEW v_active_menu_items AS
SELECT
    mi.item_id,
    mi.item_name,
    mi.description,
    mi.price,
    mi.preparation_time_minutes,
    mi.image_url,
    mc.category_id,
    mc.category_name,
    mc.display_order AS category_order
FROM menu_items mi
LEFT JOIN menu_categories mc ON mi.category_id = mc.category_id
WHERE mi.is_available = TRUE
AND (mc.is_active = TRUE OR mc.is_active IS NULL)
ORDER BY mc.display_order, mi.item_name;

CREATE OR REPLACE VIEW v_user_cart_details AS
SELECT
    sc.cart_id,
    sc.user_id,
    u.username,
    ci.cart_item_id,
    ci.item_id,
    mi.item_name,
    mi.price AS unit_price,
    ci.quantity,
    (mi.price * ci.quantity) AS subtotal,
    ci.added_at
FROM shopping_carts sc
JOIN users u ON sc.user_id = u.user_id
LEFT JOIN cart_items ci ON sc.cart_id = ci.cart_id
LEFT JOIN menu_items mi ON ci.item_id = mi.item_id
WHERE u.is_active = TRUE;

CREATE OR REPLACE VIEW v_order_summary AS
SELECT
    o.order_id,
    o.user_id,
    u.username,
    u.email,
    u.phone_number,
    o.order_date,
    o.pickup_time,
    o.total_amount,
    o.order_status,
    o.payment_status,
    o.payment_method,
    o.special_instructions,
    COUNT(oi.order_item_id) AS total_items
FROM orders o
JOIN users u ON o.user_id = u.user_id
LEFT JOIN order_items oi ON o.order_id = oi.order_id
GROUP BY
    o.order_id,
    o.user_id,
    u.username,
    u.email,
    u.phone_number,
    o.order_date,
    o.pickup_time,
    o.total_amount,
    o.order_status,
    o.payment_status,
    o.payment_method,
    o.special_instructions;

CREATE OR REPLACE VIEW v_order_details AS
SELECT
    o.order_id,
    o.user_id,
    u.username,
    o.order_date,
    o.pickup_time,
    o.order_status,
    o.payment_status,
    oi.order_item_id,
    oi.item_id,
    mi.item_name,
    oi.quantity,
    oi.unit_price,
    oi.subtotal,
    mc.category_name
FROM orders o
JOIN users u ON o.user_id = u.user_id
JOIN order_items oi ON o.order_id = oi.order_id
JOIN menu_items mi ON oi.item_id = mi.item_id
LEFT JOIN menu_categories mc ON mi.category_id = mc.category_id;

CREATE OR REPLACE VIEW v_daily_order_stats AS
SELECT
    DATE(order_date) AS order_day,
    COUNT(DISTINCT order_id) AS total_orders,
    SUM(total_amount) AS total_revenue,
    AVG(total_amount) AS average_order_value,
    COUNT(DISTINCT user_id) AS unique_customers
FROM orders
WHERE order_status != 'CANCELLED'
GROUP BY DATE(order_date)
ORDER BY order_day DESC;

CREATE OR REPLACE VIEW v_popular_menu_items AS
SELECT
    mi.item_id,
    mi.item_name,
    mc.category_name,
    COUNT(oi.order_item_id) AS times_ordered,
    SUM(oi.quantity) AS total_quantity_sold,
    SUM(oi.subtotal) AS total_revenue
FROM menu_items mi
LEFT JOIN order_items oi ON mi.item_id = oi.item_id
LEFT JOIN menu_categories mc ON mi.category_id = mc.category_id
GROUP BY mi.item_id, mi.item_name, mc.category_name
ORDER BY times_ordered DESC, total_quantity_sold DESC;

CREATE OR REPLACE VIEW v_pending_orders AS
SELECT
    o.order_id,
    o.user_id,
    u.username,
    u.phone_number,
    o.order_date,
    o.pickup_time,
    o.total_amount,
    o.order_status,
    o.special_instructions,
    STRING_AGG(
        mi.item_name || ' x' || oi.quantity,
        ', '
        ORDER BY mi.item_name
    ) AS order_items
FROM orders o
JOIN users u ON o.user_id = u.user_id
JOIN order_items oi ON o.order_id = oi.order_id
JOIN menu_items mi ON oi.item_id = mi.item_id
WHERE o.order_status IN ('PENDING', 'CONFIRMED', 'PREPARING')
GROUP BY
    o.order_id,
    o.user_id,
    u.username,
    u.phone_number,
    o.order_date,
    o.pickup_time,
    o.total_amount,
    o.order_status,
    o.special_instructions
ORDER BY o.pickup_time ASC;

CREATE OR REPLACE VIEW v_user_order_history AS
SELECT
    u.user_id,
    u.username,
    u.email,
    COUNT(DISTINCT o.order_id) AS total_orders,
    SUM(o.total_amount) AS total_spent,
    AVG(o.total_amount) AS average_order_value,
    MAX(o.order_date) AS last_order_date,
    MIN(o.order_date) AS first_order_date
FROM users u
LEFT JOIN orders o ON u.user_id = o.user_id
WHERE u.is_active = TRUE
AND (o.order_status IS NULL OR o.order_status != 'CANCELLED')
GROUP BY u.user_id, u.username, u.email;

CREATE OR REPLACE VIEW v_category_performance AS
SELECT
    mc.category_id,
    mc.category_name,
    COUNT(DISTINCT oi.order_item_id) AS items_sold,
    SUM(oi.quantity) AS total_quantity,
    SUM(oi.subtotal) AS total_revenue,
    COUNT(DISTINCT mi.item_id) AS unique_items_in_category
FROM menu_categories mc
LEFT JOIN menu_items mi ON mc.category_id = mi.category_id
LEFT JOIN order_items oi ON mi.item_id = oi.item_id
WHERE mc.is_active = TRUE
GROUP BY mc.category_id, mc.category_name
ORDER BY total_revenue DESC NULLS LAST;

COMMENT ON VIEW v_active_menu_items IS 'Active menu items with category details';
COMMENT ON VIEW v_user_cart_details IS 'User shopping cart with item details';
COMMENT ON VIEW v_order_summary IS 'Order summary with user information';
COMMENT ON VIEW v_order_details IS 'Detailed order information with items';
COMMENT ON VIEW v_daily_order_stats IS 'Daily order statistics and revenue';
COMMENT ON VIEW v_popular_menu_items IS 'Most popular menu items by orders';
COMMENT ON VIEW v_pending_orders IS 'Pending orders for kitchen display';
COMMENT ON VIEW v_user_order_history IS 'User order history summary';
COMMENT ON VIEW v_category_performance IS 'Sales performance by category';