const { pool } = require('../config/database');

// Get targets (optionally filter by month/year)
exports.getAll = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { month, year } = req.query;

    let query = 'SELECT * FROM targets WHERE user_id = ?';
    const params = [userId];

    if (month) {
      query += ' AND month = ?';
      params.push(parseInt(month));
    }
    if (year) {
      query += ' AND year = ?';
      params.push(parseInt(year));
    }

    query += ' ORDER BY year DESC, month DESC';

    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// Get or create targets for a specific month
exports.getOrCreate = async (req, res, next) => {
  try {
    const userId = req.userId;
    const month = parseInt(req.params.month);
    const year = parseInt(req.params.year);

    if (!month || month < 1 || month > 12) {
      return res.status(400).json({ success: false, message: 'Invalid month' });
    }
    if (!year || year < 2000 || year > 2100) {
      return res.status(400).json({ success: false, message: 'Invalid year' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM targets WHERE user_id = ? AND month = ? AND year = ?',
      [userId, month, year]
    );

    if (rows.length > 0) {
      return res.json({ success: true, data: rows[0] });
    }

    // Return a default target object (not saved to DB yet)
    res.json({
      success: true,
      data: { user_id: userId, month, year, income_target: 0, expense_target: 0 }
    });
  } catch (err) {
    next(err);
  }
};

// Upsert targets for a specific month
exports.upsert = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { month, year, incomeTarget, expenseTarget } = req.body;

    if (!month || month < 1 || month > 12) {
      return res.status(400).json({ success: false, message: 'Month must be between 1 and 12' });
    }
    if (!year || year < 2000 || year > 2100) {
      return res.status(400).json({ success: false, message: 'Year must be valid' });
    }

    const inc = parseFloat(incomeTarget) || 0;
    const exp = parseFloat(expenseTarget) || 0;

    if (inc < 0 || exp < 0) {
      return res.status(400).json({ success: false, message: 'Targets cannot be negative' });
    }

    // Upsert
    await pool.query(
      `INSERT INTO targets (user_id, month, year, income_target, expense_target)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE income_target = VALUES(income_target), expense_target = VALUES(expense_target)`,
      [userId, parseInt(month), parseInt(year), inc, exp]
    );

    const [rows] = await pool.query(
      'SELECT * FROM targets WHERE user_id = ? AND month = ? AND year = ?',
      [userId, parseInt(month), parseInt(year)]
    );

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Delete targets for a specific month
exports.remove = async (req, res, next) => {
  try {
    const userId = req.userId;
    const month = parseInt(req.params.month);
    const year = parseInt(req.params.year);

    await pool.query('DELETE FROM targets WHERE user_id = ? AND month = ? AND year = ?', [userId, month, year]);
    res.json({ success: true, message: 'Targets deleted' });
  } catch (err) {
    next(err);
  }
};
