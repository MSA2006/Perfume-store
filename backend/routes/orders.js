const express = require('express');
const router = express.Router();
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/orders - get user's orders
router.get('/', async (req, res) => {
  try {
    const orders = await db.query(
      `SELECT o.order_id, o.total_amount, o.status, o.shipping_addr, o.created_at
       FROM ORDERS o WHERE o.user_id = :user_id ORDER BY o.created_at DESC`,
      [req.user.user_id]
    );

    // For each order, get its items
    const result = [];
    for (const order of orders.rows) {
      const items = await db.query(
        `SELECT oi.quantity, oi.unit_price, p.name, b.name as brand_name
         FROM ORDER_ITEMS oi
         JOIN PRODUCTS p ON oi.product_id = p.product_id
         JOIN BRANDS b ON p.brand_id = b.brand_id
         WHERE oi.order_id = :order_id`,
        [order.ORDER_ID]
      );
      result.push({ ...order, items: items.rows });
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// POST /api/orders/checkout - place order from cart
router.post('/checkout', async (req, res) => {
  const { shipping_addr } = req.body;
  if (!shipping_addr) return res.status(400).json({ error: 'Shipping address required' });

  try {
    const oracledb = require('oracledb');

    const cartResult = await db.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock
       FROM CART c JOIN PRODUCTS p ON c.product_id = p.product_id
       WHERE c.user_id = :user_id`,
      [req.user.user_id]
    );

    if (cartResult.rows.length === 0)
      return res.status(400).json({ error: 'Cart is empty' });

    for (const item of cartResult.rows) {
      if (item.STOCK < item.QUANTITY)
        return res.status(400).json({ error: `Insufficient stock` });
    }

    const total = cartResult.rows.reduce((sum, item) => sum + (item.PRICE * item.QUANTITY), 0);

    // Insert order and get the new ID
    const orderResult = await db.query(
      `INSERT INTO ORDERS (user_id, total_amount, shipping_addr)
       VALUES (:user_id, :total, :addr)
       RETURNING order_id INTO :order_id`,
      {
        user_id: req.user.user_id,
        total: total,
        addr: shipping_addr,
        order_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );

    const newOrderId = orderResult.outBinds.order_id[0];

    // Insert order items
    for (const item of cartResult.rows) {
      await db.query(
        `INSERT INTO ORDER_ITEMS (order_id, product_id, quantity, unit_price)
         VALUES (:order_id, :product_id, :quantity, :price)`,
        [newOrderId, item.PRODUCT_ID, item.QUANTITY, item.PRICE],
        { autoCommit: true }
      );
      await db.query(
        `UPDATE PRODUCTS SET stock = stock - :qty WHERE product_id = :pid`,
        [item.QUANTITY, item.PRODUCT_ID],
        { autoCommit: true }
      );
    }

    // Clear cart
    await db.query(
      `DELETE FROM CART WHERE user_id = :user_id`,
      [req.user.user_id],
      { autoCommit: true }
    );

    res.status(201).json({ message: 'Order placed successfully', order_id: newOrderId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

module.exports = router;