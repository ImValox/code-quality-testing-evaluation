const logger = require('../config/logger');
const db = require('../db/database');

const buildProductQuery = (query = {}) => {
  const conditions = [];
  const params = [];

  if (query.category) {
    conditions.push('products.category_id = ?');
    params.push(Number(query.category));
  }

  if (query.q?.trim()) {
    conditions.push('products.name LIKE ?');
    params.push(`%${query.q.trim()}%`);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';

  return {
    params,
    sql: `SELECT products.*, categories.name AS category_name FROM products LEFT JOIN categories ON categories.id = products.category_id${where}`
  };
};

exports.buildProductQuery = buildProductQuery;

exports.getAllProducts = (req, res) => {
  const database = db.getDb();
  const { params, sql } = buildProductQuery(req.query);

  database.all(sql, params, async function (error, products) {
    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const productsWithDetails = [];

    for (const product of products) {
      await new Promise((resolve) => {
        database.get('SELECT COUNT(*) as total FROM products WHERE price <= ?', [product.price], (err, result) => {
          if (!err) {
            product.cheaperCount = result.total;
          }
          resolve();
        });
      });

      await new Promise((resolve) => {
        database.get('SELECT AVG(price) as avg FROM products', [], (err, result) => {
          if (!err) {
            product.avgPrice = result.avg;
          }
          resolve();
        });
      });

      productsWithDetails.push(product);
    }

    res.json({
      data: productsWithDetails,
      message: 'success'
    });
  });
};

exports.createProduct = (req, res) => {
  const { category_id = null, name, price, stock } = req.body;
  const database = db.getDb();

  database.run(
    `INSERT INTO products (name, price, stock, category_id) VALUES (?, ?, ?, ?)`,
    [name, price, stock, category_id],
    function (err) {
      if (err) {
        logger.error(err);
        return res.status(500).json({ error: 'Error creating product' });
      }
      res.status(201).json({
        category_id,
        id: this.lastID,
        name,
        price,
        stock
      });
    }
  );
};

exports.getProduct = (req, res) => {
  const id = req.params.id;
  const database = db.getDb();

  database.get('SELECT * FROM products WHERE id = ?', [id], (error, result) => {
    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.json({
      data: result,
      message: 'success'
    });
  });
};

exports.updateStock = (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;
  const database = db.getDb();

  database.run(`UPDATE products SET stock = ? WHERE id = ?`, [stock, id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to update stock' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true });
  });
};
