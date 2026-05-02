const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/products/brands - all brands
router.get('/brands', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT brand_id, name, description, origin,
              (SELECT COUNT(*) FROM PRODUCTS p WHERE p.brand_id = b.brand_id) as product_count
       FROM BRANDS b ORDER BY name`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch brands' });
  }
});

// GET /api/products/brands/:id - single brand
router.get('/brands/:id', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM BRANDS WHERE brand_id = :id`,
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Brand not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch brand' });
  }
});

// GET /api/products?brand_id=&category= - all products with optional filters
router.get('/', async (req, res) => {
  const { brand_id, category } = req.query;
  let sql = `SELECT p.*, b.name as brand_name FROM PRODUCTS p
             JOIN BRANDS b ON p.brand_id = b.brand_id WHERE 1=1`;
  const binds = [];

  if (brand_id) {
    sql += ` AND p.brand_id = :brand_id`;
    binds.push(brand_id);
  }
  if (category) {
    sql += ` AND p.category = :category`;
    binds.push(category);
  }
  sql += ` ORDER BY p.name`;

  try {
    const result = await db.query(sql, binds);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/:id - single product
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, b.name as brand_name, b.origin FROM PRODUCTS p
       JOIN BRANDS b ON p.brand_id = b.brand_id
       WHERE p.product_id = :id`,
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Product not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

module.exports = router;