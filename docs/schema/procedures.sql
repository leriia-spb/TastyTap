-- Stored Procedures for FastFood Preorder Platform

-- Procedure: Add item to cart
CREATE OR REPLACE FUNCTION add_to_cart(
    p_user_id BIGINT,
    p_item_id BIGINT,
    p_quantity INTEGER
) RETURNS VOID AS $$
DECLARE
    v_cart_id BIGINT;
BEGIN
    SELECT cart_id INTO v_cart_id
    FROM shopping_carts
    WHERE user_id = p_user_id;

    IF v_cart_id IS NULL THEN
        INSERT INTO shopping_carts (user_id)
        VALUES (p_user_id)
        RETURNING cart_id INTO v_cart_id;
    END IF;

    INSERT INTO cart_items (cart_id, item_id, quantity)
    VALUES (v_cart_id, p_item_id, p_quantity)
    ON CONFLICT (cart_id, item_id)
    DO UPDATE SET
        quantity = cart_items.quantity + p_quantity,
        added_at = CURRENT_TIMESTAMP;

    UPDATE shopping_carts
    SET updated_at = CURRENT_TIMESTAMP
    WHERE cart_id = v_cart_id;
END;
$$ LANGUAGE plpgsql;

-- Procedure: Calculate cart total
CREATE OR REPLACE FUNCTION calculate_cart_total(p_user_id BIGINT)
RETURNS NUMERIC AS $$
DECLARE
    v_total NUMERIC(10, 2);
BEGIN
    SELECT COALESCE(SUM(mi.price * ci.quantity), 0)
    INTO v_total
    FROM shopping_carts sc
    JOIN cart_items ci ON sc.cart_id = ci.cart_id
    JOIN menu_items mi ON ci.item_id = mi.item_id
    WHERE sc.user_id = p_user_id
    AND mi.is_available = TRUE;

    RETURN v_total;
END;
$$ LANGUAGE plpgsql;

-- Procedure: Create order from cart
CREATE OR REPLACE FUNCTION create_order_from_cart(
    p_user_id BIGINT,
    p_pickup_time TIMESTAMP,
    p_payment_method VARCHAR(50),
    p_special_instructions TEXT DEFAULT NULL
) RETURNS BIGINT AS $$
DECLARE
    v_order_id BIGINT;
    v_cart_id BIGINT;
    v_total_amount NUMERIC(10, 2);
    v_cart_item RECORD;
BEGIN
    SELECT cart_id INTO v_cart_id
    FROM shopping_carts
    WHERE user_id = p_user_id;

    IF v_cart_id IS NULL THEN
        RAISE EXCEPTION 'Cart not found for user';
    END IF;
    v_total_amount := calculate_cart_total(p_user_id);

    IF v_total_amount = 0 THEN
        RAISE EXCEPTION 'Cart is empty';
    END IF;

    INSERT INTO orders (
        user_id,
        pickup_time,
        total_amount,
        order_status,
        payment_status,
        payment_method,
        special_instructions
    ) VALUES (
        p_user_id,
        p_pickup_time,
        v_total_amount,
        'PENDING',
        'PENDING',
        p_payment_method,
        p_special_instructions
    ) RETURNING order_id INTO v_order_id;

    FOR v_cart_item IN
        SELECT ci.item_id, ci.quantity, mi.price
        FROM cart_items ci
        JOIN menu_items mi ON ci.item_id = mi.item_id
        WHERE ci.cart_id = v_cart_id
        AND mi.is_available = TRUE
    LOOP
        INSERT INTO order_items (
            order_id,
            item_id,
            quantity,
            unit_price,
            subtotal
        ) VALUES (
            v_order_id,
            v_cart_item.item_id,
            v_cart_item.quantity,
            v_cart_item.price,
            v_cart_item.price * v_cart_item.quantity
        );
    END LOOP;

    DELETE FROM cart_items WHERE cart_id = v_cart_id;

    RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;

-- Procedure: Update order status
CREATE OR REPLACE FUNCTION update_order_status(
    p_order_id BIGINT,
    p_new_status VARCHAR(30)
) RETURNS VOID AS $$
BEGIN
    UPDATE orders
    SET order_status = p_new_status
    WHERE order_id = p_order_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order not found';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Procedure: Get user order history
CREATE OR REPLACE FUNCTION get_user_order_history(p_user_id BIGINT)
RETURNS TABLE (
    order_id BIGINT,
    order_date TIMESTAMP,
    pickup_time TIMESTAMP,
    total_amount NUMERIC,
    order_status VARCHAR,
    payment_status VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        o.order_id,
        o.order_date,
        o.pickup_time,
        o.total_amount,
        o.order_status,
        o.payment_status
    FROM orders o
    WHERE o.user_id = p_user_id
    ORDER BY o.order_date DESC;
END;
$$ LANGUAGE plpgsql;

-- Procedure: Get available menu items by category
CREATE OR REPLACE FUNCTION get_menu_items_by_category(p_category_id BIGINT DEFAULT NULL)
RETURNS TABLE (
    item_id BIGINT,
    item_name VARCHAR,
    description TEXT,
    price NUMERIC,
    category_name VARCHAR,
    preparation_time_minutes INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        mi.item_id,
        mi.item_name,
        mi.description,
        mi.price,
        mc.category_name,
        mi.preparation_time_minutes
    FROM menu_items mi
    LEFT JOIN menu_categories mc ON mi.category_id = mc.category_id
    WHERE mi.is_available = TRUE
    AND (p_category_id IS NULL OR mi.category_id = p_category_id)
    ORDER BY mc.display_order, mi.item_name;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Update menu_items updated_at timestamp
CREATE OR REPLACE FUNCTION update_menu_item_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_menu_item_timestamp
BEFORE UPDATE ON menu_items
FOR EACH ROW
EXECUTE FUNCTION update_menu_item_timestamp();

-- Trigger: Update shopping_carts updated_at timestamp
CREATE OR REPLACE FUNCTION update_cart_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE shopping_carts
    SET updated_at = CURRENT_TIMESTAMP
    WHERE cart_id = NEW.cart_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_cart_timestamp
AFTER INSERT OR UPDATE ON cart_items
FOR EACH ROW
EXECUTE FUNCTION update_cart_timestamp();