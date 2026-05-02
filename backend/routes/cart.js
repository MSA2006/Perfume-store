const express = require('express');
const router = express.Router();
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

// All cart routes require login
router.use(authMiddleware);

// GET /api/cart - get user's cart
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.cart_id, c.quantity, p.product_id, p.name, p.price,
              p.size_ml, p.category, b.name as brand_name,
              (p.price * c.quantity) as subtotal
       FROM CART c
       JOIN PRODUCTS p ON c.product_id = p.product_id
       JOIN BRANDS b ON p.brand_id = b.brand_id
       WHERE c.user_id = :user_id`,
      [req.user.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// POST /api/cart - add item to cart
router.post('/', async (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  if (!product_id) return res.status(400).json({ error: 'product_id required' });

  try {
    // Check if already in cart -> update quantity
    const existing = await db.query(
      `SELECT cart_id, quantity FROM CART WHERE user_id = :user_id AND product_id = :product_id`,
      [req.user.user_id, product_id]
    );

    if (existing.rows.length > 0) {
      const newQty = existing.rows[0].QUANTITY + quantity;
      await db.query(
        `UPDATE CART SET quantity = :qty WHERE cart_id = :cart_id`,
        [newQty, existing.rows[0].CART_ID],
        { autoCommit: true }
      );
      return res.json({ message: 'Cart updated' });
    }

    await db.query(
      `INSERT INTO CART (user_id, product_id, quantity) VALUES (:user_id, :product_id, :quantity)`,
      [req.user.user_id, product_id, quantity],
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Added to cart' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

// PUT /api/cart/:cart_id - update quantity
router.put('/:cart_id', async (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity < 1) return res.status(400).json({ error: 'Invalid quantity' });

  try {
    await db.query(
      `UPDATE CART SET quantity = :qty WHERE cart_id = :cart_id AND user_id = :user_id`,
      [quantity, req.params.cart_id, req.user.user_id],
      { autoCommit: true }
    );
    res.json({ message: 'Quantity updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// DELETE /api/cart/:cart_id - remove item
router.delete('/:cart_id', async (req, res) => {
  try {
    await db.query(
      `DELETE FROM CART WHERE cart_id = :cart_id AND user_id = :user_id`,
      [req.params.cart_id, req.user.user_id],
      { autoCommit: true }
    );
    res.json({ message: 'Item removed' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

module.exports = router;