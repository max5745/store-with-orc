const db = require("../config/supabaseClient");

const getAllOrders = async (req, res) => {
    try {
        const { status, search } = req.query;
        let query = "SELECT * FROM order_list_view";
        const params = [];

        if (status || search) {
            query += " WHERE";
            if (status) {
                params.push(status);
                query += ` status = $${params.length}`;
            }
            if (search) {
                if (status) query += " AND";
                params.push(`%${search}%`);
                query += ` (order_id::text LIKE $${params.length} OR tracking_number ILIKE $${params.length})`;
            }
        }

        query += " ORDER BY order_id DESC";

        const result = await db.query(query, params);
        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        // Get basic order info
        const orderResult = await db.query(
            "SELECT * FROM order_list_view WHERE order_id = $1",
            [id]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        // Get items
        const itemsResult = await db.query(
            `SELECT oi.*, pv.sku, p.name as product_name, pv.image_url 
             FROM order_items oi
             JOIN product_variants pv ON oi.variant_id = pv.variant_id
             JOIN products p ON pv.product_id = p.product_id
             WHERE oi.order_id = $1`,
            [id]
        );

        // Get shipment details
        const shipmentResult = await db.query(
            "SELECT * FROM shipments WHERE order_id = $1",
            [id]
        );

        // Get payment details
        const paymentResult = await db.query(
            "SELECT * FROM payments WHERE order_id = $1",
            [id]
        );

        const order = orderResult.rows[0];
        order.items = itemsResult.rows;
        order.shipment = shipmentResult.rows[0];
        order.payment = paymentResult.rows[0];

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, payment_status, shipment_status, tracking_number } = req.body;

        await db.query("BEGIN");

        if (status) {
            await db.query("UPDATE orders SET status = $1 WHERE order_id = $2", [status, id]);
        }
        if (payment_status) {
            await db.query("UPDATE orders SET payment_status = $1 WHERE order_id = $2", [payment_status, id]);
            // If payment_status is 'paid', update payments table too
            if (payment_status === 'paid') {
                await db.query("UPDATE payments SET status = 'completed', paid_at = NOW() WHERE order_id = $1", [id]);
            }
        }
        if (shipment_status || tracking_number) {
            const updateShipment = [];
            const params = [id];

            if (shipment_status) {
                params.push(shipment_status);
                updateShipment.push(`status = $${params.length}`);
                if (shipment_status === 'shipped') {
                    updateShipment.push("shipped_at = NOW()");
                }
            }
            if (tracking_number) {
                params.push(tracking_number);
                updateShipment.push(`tracking_number = $${params.length}`);
            }

            if (updateShipment.length > 0) {
                await db.query(`UPDATE shipments SET ${updateShipment.join(', ')} WHERE order_id = $1`, params);
            }
        }

        await db.query("COMMIT");

        res.status(200).json({
            success: true,
            message: "Order updated successfully"
        });
    } catch (error) {
        await db.query("ROLLBACK");
        res.status(500).json({ success: false, message: error.message });
    }
};

const createOrder = async (req, res) => {
    try {
        const { user_id, items, total_amount, payment_method, address } = req.body;

        await db.query("BEGIN");

        // 1. Create order
        const orderRes = await db.query(
            "INSERT INTO orders (user_id, total_amount, status, payment_status) VALUES ($1, $2, 'pending', 'unpaid') RETURNING *",
            [user_id, total_amount]
        );
        const newOrder = orderRes.rows[0];

        // 2. Add items
        for (const item of items) {
            await db.query(
                "INSERT INTO order_items (order_id, variant_id, price, quantity) VALUES ($1, $2, $3, $4)",
                [newOrder.order_id, item.variant_id, item.price, item.quantity]
            );
            // Deduct stock
            await db.query(
                "UPDATE product_variants SET stock_quantity = stock_quantity - $1 WHERE variant_id = $2",
                [item.quantity, item.variant_id]
            );
        }

        // 3. Create payment record
        await db.query(
            "INSERT INTO payments (order_id, method, status) VALUES ($1, $2, 'pending')",
            [newOrder.order_id, payment_method]
        );

        // 4. Create shipment record
        await db.query(
            "INSERT INTO shipments (order_id, address, status) VALUES ($1, $2, 'preparing')",
            [newOrder.order_id, address]
        );

        await db.query("COMMIT");

        res.status(201).json({
            success: true,
            data: newOrder
        });
    } catch (error) {
        await db.query("ROLLBACK");
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    createOrder
};
