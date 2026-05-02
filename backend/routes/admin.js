const express = require('express');
const router = express.Router();
const db = require('../db');
const { adminMiddleware } = require('../middleware/auth');

router.use(adminMiddleware);

// GET /api/admin/stats - dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [users, products, orders, revenue] = await Promise.all([
      db.query(`SELECT COUNT(*) as cnt FROM USERS WHERE role = 'customer'`),
      db.query(`SELECT COUNT(*) as cnt FROM PRODUCTS`),
      db.query(`SELECT COUNT(*) as cnt FROM ORDERS`),
      db.query(`SELECT NVL(SUM(total_amount), 0) as total FROM ORDERS WHERE status != 'Cancelled'`)
    ]);
    res.json({
      total_users: users.rows[0].CNT,
      total_products: products.rows[0].CNT,
      total_orders: orders.rows[0].CNT,
      total_revenue: revenue.rows[0].TOTAL
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/admin/orders - all orders
router.get('/orders', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT o.order_id, o.total_amount, o.status, o.shipping_addr, o.created_at,
              u.full_name, u.email
       FROM ORDERS o JOIN USERS u ON o.user_id = u.user_id
       ORDER BY o.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// PUT /api/admin/orders/:id/status - update order status
router.put('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ error: 'Invalid status' });

  try {
    await db.query(
      `UPDATE ORDERS SET status = :status WHERE order_id = :id`,
      [status, req.params.id],
      { autoCommit: true }
    );
    res.json({ message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// GET /api/admin/products - all products
router.get('/products', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, b.name as brand_name FROM PRODUCTS p
       JOIN BRANDS b ON p.brand_id = b.brand_id ORDER BY b.name, p.name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// POST /api/admin/products - add product
router.post('/products', async (req, res) => {
  const { brand_id, name, description, price, stock, size_ml, category } = req.body;
  if (!brand_id || !name || !price)
    return res.status(400).json({ error: 'brand_id, name, and price are required' });

  try {
    await db.query(
      `INSERT INTO PRODUCTS (brand_id, name, description, price, stock, size_ml, category)
       VALUES (:brand_id, :name, :desc, :price, :stock, :size_ml, :category)`,
      [brand_id, name, description || '', price, stock || 0, size_ml || null, category || 'Unisex'],
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Product added' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add product' });
  }
});

// PUT /api/admin/products/:id/stock - update stock
router.put('/products/:id/stock', async (req, res) => {
  const { stock } = req.body;
  if (stock === undefined || stock < 0)
    return res.status(400).json({ error: 'Valid stock value required' });

  try {
    await db.query(
      `UPDATE PRODUCTS SET stock = :stock WHERE product_id = :id`,
      [stock, req.params.id],
      { autoCommit: true }
    );
    res.json({ message: 'Stock updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

// DELETE /api/admin/products/:id
router.delete('/products/:id', async (req, res) => {
  try {
    await db.query(
      `DELETE FROM PRODUCTS WHERE product_id = :id`,
      [req.params.id],
      { autoCommit: true }
    );
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// GET /api/admin/users - all customers
router.get('/users', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT user_id, full_name, email, phone, role, created_at FROM USERS ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;