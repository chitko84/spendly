const { pool } = require('../config/database');

// Get all transactions for current user
exports.getAll = async (req, res, next) => {
  try {
    const userId = req.userId;
    const [rows] = await pool.query(
      `SELECT t.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = ?
       ORDER BY t.transaction_date DESC, t.id DESC`,
      [userId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// Get single transaction (must belong to user)
exports.getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.id = ? AND t.user_id = ?`,
      [req.params.id, req.userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Create transaction
exports.create = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { title, amount, type, categoryId, transaction_date, note } = req.body;

    // Validation
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    if (!amount || parseFloat(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }
    if (!type || !['income', 'expense'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Type must be income or expense' });
    }
    if (!categoryId) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }
    if (!transaction_date) {
      return res.status(400).json({ success: false, message: 'Transaction date is required' });
    }

    // Validate category exists
    const [catRows] = await pool.query('SELECT * FROM categories WHERE id = ?', [categoryId]);
    if (catRows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid category' });
    }

    const [result] = await pool.query(
      'INSERT INTO transactions (user_id, title, amount, type, category_id, transaction_date, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, title.trim(), parseFloat(amount), type, categoryId, transaction_date, note || null]
    );

    const [rows] = await pool.query(
      `SELECT t.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.id = ?`,
      [result.insertId]
    );

    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Update transaction (must belong to user)
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { title, amount, type, categoryId, transaction_date, note } = req.body;

    const [existing] = await pool.query('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Validation
    if (title !== undefined && (!title || !title.trim())) {
      return res.status(400).json({ success: false, message: 'Title cannot be empty' });
    }
    if (amount !== undefined && (isNaN(amount) || parseFloat(amount) <= 0)) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }
    if (type !== undefined && !['income', 'expense'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Type must be income or expense' });
    }
    if (categoryId !== undefined) {
      const [catRows] = await pool.query('SELECT * FROM categories WHERE id = ?', [categoryId]);
      if (catRows.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid category' });
      }
    }

    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (amount !== undefined) updates.amount = parseFloat(amount);
    if (type !== undefined) updates.type = type;
    if (categoryId !== undefined) updates.category_id = categoryId;
    if (transaction_date !== undefined) updates.transaction_date = transaction_date;
    if (note !== undefined) updates.note = note || null;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    const setClauses = Object.keys(updates).map((k) => `${k} = ?`).join(', ');
    const values = Object.values(updates);

    await pool.query(`UPDATE transactions SET ${setClauses} WHERE id = ? AND user_id = ?`, [...values, id, userId]);

    const [rows] = await pool.query(
      `SELECT t.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.id = ?`,
      [id]
    );

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Delete transaction (must belong to user)
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const [existing] = await pool.query('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    await pool.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    res.json({ success: true, message: 'Transaction deleted' });
  } catch (err) {
    next(err);
  }
};
