const logger = require('../config/logger');
const db = require('../db/database');

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const parsePositiveInt = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
};

const SORT_COLUMNS = new Set(['created_at', 'name', 'price', 'stock']);
const ORDERS = new Set(['asc', 'desc']);

const buildProductQuery = (query = {}) => {
  const sort = query.sort ?? 'id';
  if (sort !== 'id' && !SORT_COLUMNS.has(sort)) {
    return { error: `Invalid sort, expected one of: ${[...SORT_COLUMNS].join(', ')}` };
  }

  const order = (query.order ?? 'asc').toLowerCase();
  if (!ORDERS.has(order)) {
    return { error: 'Invalid order, expected asc or desc' };
  }

  const page = parsePositiveInt(query.page, 1);
  const limit = parsePositiveInt(query.limit, DEFAULT_LIMIT);
  if (page === null || limit === null || limit > MAX_LIMIT) {
    return { error: `Invalid pagination, page and limit must be positive integers (limit <= ${MAX_LIMIT})` };
  }

  const conditions = [];
  const params = [];

  for (const [key, operator] of [
    ['minPrice', '>='],
    ['maxPrice', '<=']
  ]) {
    if (query[key] === undefined || query[key] === '') continue;
    const value = Number(query[key]);
    if (Number.isNaN(value) || value < 0) {
      return { error: `Invalid ${key}, expected a positive number` };
    }
    conditions.push(`products.price ${operator} ?`);
    params.push(value);
  }

  if (query.category) {
    conditions.push('products.category_id = ?');
    params.push(Number(query.category));
  }

  if (query.q?.trim()) {
    conditions.push('products.name LIKE ?');
    params.push(`%${query.q.trim()}%`);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
  const from = `FROM products LEFT JOIN categories ON categories.id = products.category_id${where}`;

  return {
    countSql: `SELECT COUNT(*) AS total ${from}`,
    limit,
    page,
    params,
    // `sort` et `order` sont validés ci-dessus : ils peuvent être insérés dans la requête.
    sql: `SELECT products.*, categories.name AS category_name ${from} ORDER BY products.${sort} ${order.toUpperCase()} LIMIT ? OFFSET ?`
  };
};

exports.buildProductQuery = buildProductQuery;

exports.getAllProducts = (req, res) => {
  const { countSql, error: queryError, limit, page, params, sql } = buildProductQuery(req.query);

  if (queryError) {
    return res.status(400).json({ error: queryError });
  }

  const database = db.getDb();

  database.get(countSql, params, (countError, count) => {
    if (countError) {
      res.status(400).json({ error: countError.message });
      return;
    }

    database.all(sql, [...params, limit, (page - 1) * limit], async function (error, products) {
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
        message: 'success',
        pagination: { limit, page, total: count.total, totalPages: Math.ceil(count.total / limit) }
      });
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
