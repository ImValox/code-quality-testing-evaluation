const logger = require('../config/logger');
const db = require('../db/database');

const isUniqueError = (err) => err.message.includes('UNIQUE');

exports.getAllCategories = (req, res) => {
  db.getDb().all('SELECT * FROM categories ORDER BY name', [], (err, categories) => {
    if (err) {
      logger.error(err);
      return res.status(500).json({ error: 'Error getting categories' });
    }
    res.json({ data: categories, message: 'success' });
  });
};

exports.getCategory = (req, res) => {
  db.getDb().get('SELECT * FROM categories WHERE id = ?', [req.params.id], (err, category) => {
    if (err) {
      logger.error(err);
      return res.status(500).json({ error: 'Error getting category' });
    }
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ data: category, message: 'success' });
  });
};

exports.createCategory = (req, res) => {
  const name = req.body.name?.trim();
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  db.getDb().run('INSERT INTO categories (name) VALUES (?)', [name], function (err) {
    if (err) {
      if (isUniqueError(err)) {
        return res.status(409).json({ error: 'Category already exists' });
      }
      logger.error(err);
      return res.status(500).json({ error: 'Error creating category' });
    }
    res.status(201).json({ id: this.lastID, name });
  });
};

exports.updateCategory = (req, res) => {
  const name = req.body.name?.trim();
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  db.getDb().run('UPDATE categories SET name = ? WHERE id = ?', [name, req.params.id], function (err) {
    if (err) {
      if (isUniqueError(err)) {
        return res.status(409).json({ error: 'Category already exists' });
      }
      logger.error(err);
      return res.status(500).json({ error: 'Error updating category' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ id: Number(req.params.id), name });
  });
};

exports.deleteCategory = (req, res) => {
  const database = db.getDb();

  // Les produits de la catégorie sont conservés, sans catégorie.
  database.run('UPDATE products SET category_id = NULL WHERE category_id = ?', [req.params.id], (updateErr) => {
    if (updateErr) {
      logger.error(updateErr);
      return res.status(500).json({ error: 'Error deleting category' });
    }

    database.run('DELETE FROM categories WHERE id = ?', [req.params.id], function (err) {
      if (err) {
        logger.error(err);
        return res.status(500).json({ error: 'Error deleting category' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Category not found' });
      }
      res.status(204).send();
    });
  });
};
