const { pool } = require('../config/database');

// Get all budgets for current user
exports.getAll = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { month, year } = req.query;
    let query = `
      SELECT b.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
      FROM budgets b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE b.user_id = ?
    `;
    const params = [userId];

    if (month) {
      query += ' AND b.month = ?';
      params.push(parseInt(month));
    }
    if (year) {
      query += ' AND b.year = ?';
      params.push(parseInt(year));
    }

    query += ' ORDER BY b.created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// Get single budget (must belong to user)
exports.getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
       FROM budgets b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = ? AND b.user_id = ?`,
      [req.params.id, req.userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Create budget
exports.create = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { categoryId, amount, month, year } = req.body;

    // Validation
    if (!categoryId) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }
    if (!amount || parseFloat(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }
    if (!month || month < 1 || month > 12) {
      return res.status(400).json({ success: false, message: 'Month must be between 1 and 12' });
    }
    if (!year || year < 2000 || year > 2100) {
      return res.status(400).json({ success: false, message: 'Year must be valid' });
    }

    // Validate category exists
    const [catRows] = await pool.query('SELECT * FROM categories WHERE id = ?', [categoryId]);
    if (catRows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid category' });
    }

    // Check duplicate (per user)
    const [existing] = await pool.query(
      'SELECT id FROM budgets WHERE user_id = ? AND category_id = ? AND month = ? AND year = ?',
      [userId, categoryId, parseInt(month), parseInt(year)]
    );
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `A budget for "${catRows[0].name}" already exists for this month`
      });
    }

    const [result] = await pool.query(
      'INSERT INTO budgets (user_id, category_id, amount, month, year) VALUES (?, ?, ?, ?, ?)',
      [userId, categoryId, parseFloat(amount), parseInt(month), parseInt(year)]
    );

    const [rows] = await pool.query(
      `SELECT b.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
       FROM budgets b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = ?`,
      [result.insertId]
    );

    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Update budget (must belong to user)
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { amount } = req.body;

    const [existing] = await pool.query('SELECT * FROM budgets WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }

    if (amount !== undefined && (isNaN(amount) || parseFloat(amount) <= 0)) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }

    if (amount !== undefined) {
      await pool.query('UPDATE budgets SET amount = ? WHERE id = ? AND user_id = ?', [parseFloat(amount), id, userId]);
    }

    const [rows] = await pool.query(
      `SELECT b.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon, c.color as category_color
       FROM budgets b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.id = ?`,
      [id]
    );

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Delete budget (must belong to user)
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const [existing] = await pool.query('SELECT * FROM budgets WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Budget not found' });
    }

    await pool.query('DELETE FROM budgets WHERE id = ? AND user_id = ?', [id, userId]);
    res.json({ success: true, message: 'Budget deleted' });
  } catch (err) {
    next(err);
  }
};
