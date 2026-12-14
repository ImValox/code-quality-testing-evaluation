const bcrypt = require('bcryptjs');

const run = (db, sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, (err) => (err ? reject(err) : resolve()));
  });

const get = (db, sql) =>
  new Promise((resolve, reject) => {
    db.get(sql, (err, row) => (err ? reject(err) : resolve(row)));
  });

const all = (db, sql) =>
  new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => (err ? reject(err) : resolve(rows)));
  });

const initDatabase = async (db) => {
  await run(
    db,
    `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstname TEXT,
      lastname TEXT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME
    )
  `
  );

  // Bases créées avant l'ajout des rôles
  const userColumns = await all(db, 'PRAGMA table_info(users)');
  if (userColumns.every((column) => column.name !== 'role')) {
    await run(db, "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'");
    await run(db, "UPDATE users SET role = 'admin' WHERE username = 'admin'");
  }

  await run(
    db,
    `
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL DEFAULT 0,
      stock INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME
    )
  `
  );

  // Add sample data if tables are empty
  const users = await get(db, 'SELECT COUNT(*) as count FROM users');
  if (users.count === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 8);
    await run(db, 'INSERT INTO users (firstname, lastname, username, password, role) VALUES (?, ?, ?, ?, ?)', [
      'Admin',
      'User',
      'admin',
      hashedPassword,
      'admin'
    ]);
  }

  const products = await get(db, 'SELECT COUNT(*) as count FROM products');
  if (products.count !== 0) {
    return;
  }

  const sampleProducts = [
    ['Laptop', 999.99, 10],
    ['Smartphone', 499.99, 15],
    ['Headphones', 79.99, 20]
  ];

  for (const product of sampleProducts) {
    await run(db, 'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)', product);
  }
};

module.exports = initDatabase;
