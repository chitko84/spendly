const { pool } = require('../config/database');

const VALID_ICONS = [
  'Utensils', 'Car', 'ShoppingBag', 'GraduationCap', 'Film', 'Receipt',
  'Wallet', 'CircleEllipsis', 'Home', 'Plane', 'HeartPulse', 'Coffee',
  'Gift', 'Briefcase', 'Smartphone', 'Wifi', 'Zap', 'Fuel', 'Bus',
  'Train', 'Bike', 'Dumbbell', 'Music', 'Gamepad2', 'BookOpen', 'Baby',
  'PawPrint', 'Landmark', 'CreditCard'
];

const VALID_TYPES = ['income', 'expense', 'both'];

// Get all categories
exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// Get single category
exports.getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Create category
exports.create = async (req, res, next) => {
  try {
    const { name, slug, type, icon, color } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    if (!type || !VALID_TYPES.includes(type)) {
      return res.status(400).json({ success: false, message: `Type must be one of: ${VALID_TYPES.join(', ')}` });
    }
    if (icon && !VALID_ICONS.includes(icon)) {
      return res.status(400).json({ success: false, message: `Invalid icon. Must be a valid Lucide icon name.` });
    }
    if (color && !/^#[0-9A-Fa-f]{6}$/.test(color)) {
      return res.status(400).json({ success: false, message: 'Color must be a valid hex color (e.g. #FF6B6B)' });
    }

    const trimmedName = name.trim();
    const finalSlug = slug ? slug.trim().toLowerCase().replace(/\s+/g, '-') : trimmedName.toLowerCase().replace(/\s+/g, '-');
    const finalIcon = icon || 'CircleEllipsis';
    const finalColor = color || '#B0BEC5';

    // Check uniqueness
    const [existingName] = await pool.query('SELECT id FROM categories WHERE name = ?', [trimmedName]);
    if (existingName.length > 0) {
      return res.status(400).json({ success: false, message: `A category named "${trimmedName}" already exists` });
    }
    const [existingSlug] = await pool.query('SELECT id FROM categories WHERE slug = ?', [finalSlug]);
    if (existingSlug.length > 0) {
      return res.status(400).json({ success: false, message: `A category with slug "${finalSlug}" already exists` });
    }

    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, type, icon, color) VALUES (?, ?, ?, ?, ?)',
      [trimmedName, finalSlug, type, finalIcon, finalColor]
    );

    const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Update category
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, icon, color } = req.body;

    const [existing] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // Validation
    if (name !== undefined) {
      if (!name || !name.trim()) {
        return res.status(400).json({ success: false, message: 'Category name cannot be empty' });
      }
      const trimmedName = name.trim();
      const [duplicateName] = await pool.query('SELECT id FROM categories WHERE name = ? AND id != ?', [trimmedName, id]);
      if (duplicateName.length > 0) {
        return res.status(400).json({ success: false, message: `A category named "${trimmedName}" already exists` });
      }
    }
    if (type !== undefined && !VALID_TYPES.includes(type)) {
      return res.status(400).json({ success: false, message: `Type must be one of: ${VALID_TYPES.join(', ')}` });
    }
    if (icon !== undefined && !VALID_ICONS.includes(icon)) {
      return res.status(400).json({ success: false, message: 'Invalid icon. Must be a valid Lucide icon name.' });
    }
    if (color !== undefined && !/^#[0-9A-Fa-f]{6}$/.test(color)) {
      return res.status(400).json({ success: false, message: 'Color must be a valid hex color (e.g. #FF6B6B)' });
    }

    const updates = {};
    if (name !== undefined) {
      updates.name = name.trim();
      updates.slug = updates.name.toLowerCase().replace(/\s+/g, '-');
    }
    if (type !== undefined) updates.type = type;
    if (icon !== undefined) updates.icon = icon;
    if (color !== undefined) updates.color = color;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    const setClauses = Object.keys(updates).map((k) => `${k} = ?`).join(', ');
    const values = Object.values(updates);

    await pool.query(`UPDATE categories SET ${setClauses} WHERE id = ?`, [...values, id]);

    const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// Delete category
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // Check if used by transactions or budgets
    const [txCount] = await pool.query('SELECT COUNT(*) as count FROM transactions WHERE category_id = ?', [id]);
    const [budgetCount] = await pool.query('SELECT COUNT(*) as count FROM budgets WHERE category_id = ?', [id]);

    const txNum = txCount[0].count;
    const budgetNum = budgetCount[0].count;

    if (txNum > 0 || budgetNum > 0) {
      const parts = [];
      if (txNum > 0) parts.push(`${txNum} transaction${txNum !== 1 ? 's' : ''}`);
      if (budgetNum > 0) parts.push(`${budgetNum} budget${budgetNum !== 1 ? 's' : ''}`);
      return res.status(400).json({
        success: false,
        message: `"${existing[0].name}" cannot be deleted because it is currently used by ${parts.join(' and ')}.`
      });
    }

    await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
};

// Get valid icons list
exports.getIcons = async (req, res) => {
  res.json({ success: true, data: VALID_ICONS });
};
